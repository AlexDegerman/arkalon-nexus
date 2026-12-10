import 'server-only'
import {
  APP_SLUGS,
  APPS,
  FIRST_LAUNCH_DATE,
  toAppSlug,
  type AppSlug
} from '@/constants/apps'
import {
  APP_METRICS,
  AVERAGE_PLAYTIME,
  PLAYER_FIELD_LABELS,
  PLAYTIME_LABEL,
  PULSE_LINES,
  getMetricGroups
} from '@/constants/metrics'
import { getPool } from '@/lib/db'
import { parseBigInt } from '@/lib/format'
import { computeEcosystem, type PayloadMap } from '@/lib/milestones'
import { buildPulse, type PulseSnapshot } from '@/lib/pulse'
import { readView } from '@/lib/viewCache'
import type {
  AboutEntryView,
  AppCardView,
  AppStatusRow,
  ChartPoint,
  DetailView,
  DistributionView,
  HeroView,
  MetricGroupView,
  MetricValueView,
  MilestoneRow,
  MilestoneView,
  OverviewView,
  PlayerFieldView,
  PlaytimeShareView,
  PlaytimeTileView,
  StatsPayload
} from '@/types/stats'

const DAY_MS = 86_400_000
const STALE_MS = 15 * 60 * 1000
const CARD_DAYS = 14
const DETAIL_DAYS = 30
const PULSE_SNAPSHOTS = 25
const MILESTONE_LIMIT = 8

type StatusState = Pick<
  AppStatusRow,
  'app_slug' | 'status' | 'last_checked_at' | 'payload' | 'payload_at'
>

interface DayRow {
  app_slug: string
  bucket: Date
  players_total: string
  active_seconds: string | null
}

type PlayerKey = PlayerFieldView['key']

const PLAYER_KEYS: readonly PlayerKey[] = [
  'total',
  'active24h',
  'active7d',
  'new24h',
  'new7d'
]

function toChartValue(value: bigint): number {
  return value <= BigInt(Number.MAX_SAFE_INTEGER)
    ? Number(value)
    : value.toString().length
}

function isStale(payloadAt: Date | null, now: number): boolean {
  return payloadAt === null || now - payloadAt.getTime() > STALE_MS
}

async function loadStatuses(
  slug: AppSlug | null
): Promise<Map<AppSlug, StatusState>> {
  const result = await getPool().query<StatusState>(
    `
    SELECT
      app_slug,
      status,
      last_checked_at,
      payload,
      payload_at
    FROM app_status
    WHERE $1::text IS NULL
      OR app_slug = $1
    `,
    [slug]
  )

  const states = new Map<AppSlug, StatusState>()
  for (const row of result.rows) {
    const known = toAppSlug(row.app_slug)
    if (known) states.set(known, row)
  }
  return states
}

async function loadDayRows(
  limit: number,
  slug: AppSlug | null
): Promise<Map<string, DayRow[]>> {
  const result = await getPool().query<DayRow>(
    `
    SELECT
      app_slug,
      bucket,
      players_total,
      active_seconds
    FROM (
      SELECT
        app_slug,
        bucket,
        payload->'players'->>'total' AS players_total,
        payload->'playtime'->>'activeSeconds' AS active_seconds,
        row_number() OVER (
          PARTITION BY app_slug
          ORDER BY bucket DESC
        ) AS rn
      FROM stat_snapshots
      WHERE granularity = 'day'
        AND ($2::text IS NULL OR app_slug = $2)
    ) ranked
    WHERE rn <= $1
    ORDER BY
      app_slug ASC,
      bucket ASC
    `,
    [limit, slug]
  )

  const grouped = new Map<string, DayRow[]>()
  for (const row of result.rows) {
    const rows = grouped.get(row.app_slug) ?? []
    rows.push(row)
    grouped.set(row.app_slug, rows)
  }
  return grouped
}

async function loadPulseRows(): Promise<PulseSnapshot[]> {
  const metricKeys = PULSE_LINES.flatMap((line) =>
    line.source.kind === 'metric' ? [line.source.key] : []
  )

  const result = await getPool().query<PulseSnapshot>(
    `
    SELECT
      app_slug,
      bucket,
      players_total,
      metrics
    FROM (
      SELECT
        app_slug,
        bucket,
        payload->'players'->>'total' AS players_total,
        (
          SELECT COALESCE(jsonb_object_agg(m.key, m.value), '{}'::jsonb)
          FROM jsonb_each(payload->'metrics') AS m
          WHERE m.key = ANY($2::text[])
        ) AS metrics,
        row_number() OVER (
          PARTITION BY app_slug
          ORDER BY bucket DESC
        ) AS rn
      FROM stat_snapshots
      WHERE granularity = 'hour'
    ) ranked
    WHERE rn <= $1
    ORDER BY
      app_slug ASC,
      bucket ASC
    `,
    [PULSE_SNAPSHOTS, metricKeys]
  )
  return result.rows
}

async function loadMilestones(): Promise<MilestoneView[]> {
  const result = await getPool().query<
    Pick<MilestoneRow, 'id' | 'label' | 'backfilled' | 'observed_at'>
  >(
    `
    SELECT
      id,
      label,
      backfilled,
      observed_at
    FROM (
      SELECT DISTINCT ON (scope, metric_key)
        id,
        label,
        backfilled,
        observed_at,
        threshold
      FROM milestones
      ORDER BY
        scope,
        metric_key,
        threshold DESC
    ) latest
    ORDER BY
      backfilled ASC,
      observed_at DESC,
      threshold DESC
    LIMIT $1
    `,
    [MILESTONE_LIMIT]
  )

  return result.rows.map((row) => ({
    id: row.id,
    label: row.label,
    backfilled: row.backfilled,
    observedAt: row.observed_at.toISOString()
  }))
}

function buildPlayersChart(rows: DayRow[], days: number): ChartPoint[] {
  return rows.slice(-days).map((row) => ({
    date: row.bucket.toISOString().slice(0, 10),
    value: toChartValue(parseBigInt(row.players_total))
  }))
}

// Each point belongs to the earlier day of a pair of consecutive day snapshots
function buildActivity(
  slug: AppSlug,
  rows: DayRow[],
  days: number
): ChartPoint[] {
  const asHours = APP_METRICS[slug].playtime !== null
  const points: ChartPoint[] = []

  for (let i = 1; i < rows.length; i++) {
    const previous = rows[i - 1]
    const current = rows[i]
    if (current.bucket.getTime() - previous.bucket.getTime() !== DAY_MS) {
      continue
    }

    const from = asHours ? previous.active_seconds : previous.players_total
    const to = asHours ? current.active_seconds : current.players_total
    if (from === null || to === null) continue

    const delta = parseBigInt(to) - parseBigInt(from)
    if (delta < 0n) continue

    const amount = toChartValue(delta)
    points.push({
      date: previous.bucket.toISOString().slice(0, 10),
      value: asHours ? Math.round((amount / 3600) * 10) / 10 : amount
    })
  }

  return points.slice(-days)
}

function activityTitle(slug: AppSlug, days: number): string {
  return APP_METRICS[slug].playtime !== null
    ? `Hours played, ${days} days`
    : `New players, ${days} days`
}

function toMetricView(
  slug: AppSlug,
  key: string,
  payload: StatsPayload
): MetricValueView | null {
  const def = APP_METRICS[slug].metrics[key]
  const raw = payload.metrics[key]
  if (!def || raw === undefined) return null

  return {
    key,
    label: def.label,
    kind: def.kind,
    value: def.kind === 'seconds' ? (parseBigInt(raw) / 3600n).toString() : raw
  }
}

function buildCard(
  slug: AppSlug,
  state: StatusState | undefined,
  rows: DayRow[],
  now: number
): AppCardView {
  const payload = state?.payload ?? null
  const status = state?.status ?? 'offline'
  const title = activityTitle(slug, CARD_DAYS)

  if (!payload) {
    return {
      slug,
      status,
      hasData: false,
      asOf: null,
      stale: false,
      playersTotal: null,
      active24h: null,
      heroMetrics: [],
      activityTitle: title,
      activity: []
    }
  }

  const heroMetrics: MetricValueView[] = []
  for (const key of APPS[slug].heroMetrics) {
    const view = toMetricView(slug, key, payload)
    if (view) heroMetrics.push(view)
  }

  return {
    slug,
    status,
    hasData: true,
    asOf: state?.payload_at?.toISOString() ?? null,
    stale: isStale(state?.payload_at ?? null, now),
    playersTotal: String(payload.players.total),
    active24h:
      payload.players.active24h === null
        ? null
        : String(payload.players.active24h),
    heroMetrics,
    activityTitle: title,
    activity: buildActivity(slug, rows, CARD_DAYS)
  }
}

function buildHero(payloads: PayloadMap, now: number): HeroView | null {
  const ecosystem = computeEcosystem(payloads)
  const gameSlugs = APP_SLUGS.filter(
    (slug) => APPS[slug].kind === 'game' && payloads[slug]
  )
  if (ecosystem.uniquePlayers === null || gameSlugs.length === 0) return null

  const portalSlug = APP_SLUGS.find((slug) => APPS[slug].kind === 'portal')
  const portalPayload = portalSlug ? payloads[portalSlug] : undefined
  const newPlayers7d = portalPayload?.players.new7d ?? null
  const launch = Date.parse(`${FIRST_LAUNCH_DATE}T00:00:00Z`)

  return {
    uniquePlayers: String(ecosystem.uniquePlayers),
    newPlayers7d: newPlayers7d === null ? null : String(newPlayers7d),
    collectiveHours:
      ecosystem.collectiveSeconds === null
        ? null
        : (ecosystem.collectiveSeconds / 3600n).toString(),
    gamesWithPlaytime: gameSlugs.filter((slug) => payloads[slug]?.playtime)
      .length,
    gamesLive: gameSlugs.length,
    daysSinceFirstLaunch: Math.max(0, Math.floor((now - launch) / DAY_MS))
  }
}

function buildPlaytimeSplit(payloads: PayloadMap): PlaytimeShareView[] {
  const entries: { slug: AppSlug; seconds: bigint }[] = []
  for (const slug of APP_SLUGS) {
    const playtime = payloads[slug]?.playtime
    if (APPS[slug].kind === 'game' && playtime) {
      entries.push({ slug, seconds: BigInt(playtime.activeSeconds) })
    }
  }

  const total = entries.reduce((sum, entry) => sum + entry.seconds, 0n)
  return entries.map((entry) => ({
    slug: entry.slug,
    hours: (entry.seconds / 3600n).toString(),
    share: total === 0n ? 0 : Number((entry.seconds * 10000n) / total) / 10000
  }))
}

async function loadOverview(): Promise<OverviewView> {
  const now = Date.now()
  const [states, dayRows, pulseRows, milestones] = await Promise.all([
    loadStatuses(null),
    loadDayRows(CARD_DAYS + 1, null),
    loadPulseRows(),
    loadMilestones()
  ])

  const payloads: PayloadMap = {}
  let updatedAt: Date | null = null
  for (const [slug, state] of states) {
    if (state.payload) payloads[slug] = state.payload
    if (!updatedAt || state.last_checked_at > updatedAt) {
      updatedAt = state.last_checked_at
    }
  }

  return {
    hasData: states.size > 0,
    updatedAt: updatedAt?.toISOString() ?? null,
    chips: APP_SLUGS.map((slug) => ({
      slug,
      status: states.get(slug)?.status ?? 'offline'
    })),
    hero: buildHero(payloads, now),
    playtimeSplit: buildPlaytimeSplit(payloads),
    cards: APP_SLUGS.map((slug) =>
      buildCard(slug, states.get(slug), dayRows.get(slug) ?? [], now)
    ),
    pulse: buildPulse(pulseRows, now),
    milestones
  }
}

function buildPlayers(payload: StatsPayload): PlayerFieldView[] {
  const fields: PlayerFieldView[] = []
  for (const key of PLAYER_KEYS) {
    const value = payload.players[key]
    if (value === null) continue
    fields.push({ key, label: PLAYER_FIELD_LABELS[key], value: String(value) })
  }
  return fields
}

function buildPlaytimeTile(
  slug: AppSlug,
  payload: StatsPayload
): PlaytimeTileView | null {
  const config = APP_METRICS[slug]
  if (!payload.playtime || config.playtime === null) return null

  const seconds = BigInt(payload.playtime.activeSeconds)
  let averageHours: string | null = null
  if (config.averagePlaytime && payload.players.total > 0) {
    const tenths = (seconds * 10n) / (BigInt(payload.players.total) * 3600n)
    averageHours = `${tenths / 10n}.${tenths % 10n}`
  }

  return {
    hours: (seconds / 3600n).toString(),
    trackedSince: payload.playtime.trackedSince,
    averageHours
  }
}

function buildDistributions(
  slug: AppSlug,
  payload: StatsPayload
): DistributionView[] {
  const views: DistributionView[] = []

  for (const [key, def] of Object.entries(APP_METRICS[slug].distributions)) {
    const counts = payload.distributions[key]
    if (!counts) continue

    const buckets = def.buckets.map((bucket) => {
      const count = counts[bucket] ?? 0
      return {
        key: bucket,
        label: def.bucketLabels?.[bucket] ?? bucket,
        count,
        small: count >= 1 && count <= 2
      }
    })

    views.push({
      key,
      label: def.label,
      buckets,
      max: Math.max(1, ...buckets.map((bucket) => bucket.count))
    })
  }

  return views
}

function buildDetail(
  slug: AppSlug,
  state: StatusState | undefined,
  rows: DayRow[],
  now: number
): DetailView {
  const payload = state?.payload ?? null
  const status = state?.status ?? 'offline'
  const title = activityTitle(slug, DETAIL_DAYS)

  if (!payload) {
    return {
      slug,
      status,
      hasData: false,
      asOf: null,
      stale: false,
      players: [],
      playtime: null,
      playersChart: [],
      activityTitle: title,
      activity: [],
      groups: [],
      distributions: [],
      about: []
    }
  }

  const config = APP_METRICS[slug]
  const players = buildPlayers(payload)
  const playtime = buildPlaytimeTile(slug, payload)

  const groups: MetricGroupView[] = []
  for (const spec of getMetricGroups(slug)) {
    const metrics: MetricValueView[] = []
    for (const key of spec.keys) {
      const view = toMetricView(slug, key, payload)
      if (view) metrics.push(view)
    }
    if (metrics.length > 0) {
      groups.push({ key: spec.group, label: spec.label, metrics })
    }
  }

  const distributions = buildDistributions(slug, payload)

  const about: AboutEntryView[] = players.map((field) => ({
    key: `player:${field.key}`,
    label: field.label,
    definition: config.players[field.key]
  }))
  if (playtime && config.playtime !== null) {
    about.push({
      key: 'playtime',
      label: PLAYTIME_LABEL,
      definition: config.playtime
    })
    if (playtime.averageHours !== null) {
      about.push({
        key: 'average_playtime',
        label: AVERAGE_PLAYTIME.label,
        definition: AVERAGE_PLAYTIME.definition
      })
    }
  }
  for (const group of groups) {
    for (const metric of group.metrics) {
      about.push({
        key: `metric:${metric.key}`,
        label: metric.label,
        definition: config.metrics[metric.key].definition
      })
    }
  }
  for (const distribution of distributions) {
    about.push({
      key: `distribution:${distribution.key}`,
      label: distribution.label,
      definition: config.distributions[distribution.key].definition
    })
  }

  return {
    slug,
    status,
    hasData: true,
    asOf: state?.payload_at?.toISOString() ?? null,
    stale: isStale(state?.payload_at ?? null, now),
    players,
    playtime,
    playersChart: buildPlayersChart(rows, DETAIL_DAYS),
    activityTitle: title,
    activity: buildActivity(slug, rows, DETAIL_DAYS),
    groups,
    distributions,
    about
  }
}

async function loadDetail(slug: AppSlug): Promise<DetailView> {
  const now = Date.now()
  const [states, dayRows] = await Promise.all([
    loadStatuses(slug),
    loadDayRows(DETAIL_DAYS + 1, slug)
  ])
  return buildDetail(slug, states.get(slug), dayRows.get(slug) ?? [], now)
}

export function getOverview(): Promise<OverviewView> {
  return readView('overview', loadOverview)
}

export function getAppDetail(slug: AppSlug): Promise<DetailView> {
  return readView(`detail:${slug}`, () => loadDetail(slug))
}
