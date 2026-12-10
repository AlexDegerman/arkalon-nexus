import type { z } from 'zod'
import type { AppSlug } from '@/constants/apps'
import type { MetricGroupKey, MetricKind } from '@/constants/metrics'
import type { statsPayloadSchema } from '@/lib/statsSchema'

export type StatsPayload = z.infer<typeof statsPayloadSchema>

export type AppStatus = 'online' | 'degraded' | 'offline'

export type SnapshotGranularity = 'hour' | 'day'

export type FailureReason =
  | 'timeout'
  | 'network'
  | 'invalid_payload'
  | 'oversize'
  | `http_${number}`

export interface AppStatusRow {
  app_slug: string
  status: AppStatus
  last_checked_at: Date
  last_ok_at: Date | null
  latency_ms: number | null
  failure_reason: FailureReason | null
  payload: StatsPayload | null
  payload_at: Date | null
}

export interface StatSnapshotRow {
  app_slug: string
  granularity: SnapshotGranularity
  bucket: Date
  payload: StatsPayload
}

export interface MilestoneRow {
  id: string
  scope: string
  metric_key: string
  threshold: string
  label: string
  backfilled: boolean
  observed_at: Date
}

export interface ChartPoint {
  date: string
  value: number
}

// For the seconds kind, value is whole hours
export interface MetricValueView {
  key: string
  label: string
  kind: MetricKind
  value: string
}

export interface PlayerFieldView {
  key: 'total' | 'active24h' | 'active7d' | 'new24h' | 'new7d'
  label: string
  value: string
}

export interface AppChipView {
  slug: AppSlug
  status: AppStatus
}

export interface HeroView {
  uniquePlayers: string
  newPlayers7d: string | null
  collectiveHours: string | null
  gamesWithPlaytime: number
  gamesLive: number
  daysSinceFirstLaunch: number
}

export interface PlaytimeShareView {
  slug: AppSlug
  hours: string
  share: number
}

export interface AppCardView {
  slug: AppSlug
  status: AppStatus
  hasData: boolean
  asOf: string | null
  stale: boolean
  playersTotal: string | null
  active24h: string | null
  heroMetrics: MetricValueView[]
  activityTitle: string
  activity: ChartPoint[]
}

export interface PulseLineView {
  key: string
  app: string
  time: string
  prefix: string
  delta: string
  suffix: string
}

export interface MilestoneView {
  id: string
  label: string
  backfilled: boolean
  observedAt: string
}

export interface OverviewView {
  hasData: boolean
  updatedAt: string | null
  chips: AppChipView[]
  hero: HeroView | null
  playtimeSplit: PlaytimeShareView[]
  cards: AppCardView[]
  pulse: PulseLineView[]
  milestones: MilestoneView[]
}

export interface PlaytimeTileView {
  hours: string
  trackedSince: string
  averageHours: string | null
}

export interface DistributionBucketView {
  key: string
  label: string
  count: number
  small: boolean
}

export interface DistributionView {
  key: string
  label: string
  buckets: DistributionBucketView[]
  max: number
}

export interface MetricGroupView {
  key: MetricGroupKey
  label: string
  metrics: MetricValueView[]
}

export interface AboutEntryView {
  key: string
  label: string
  definition: string
}

export interface DetailView {
  slug: AppSlug
  status: AppStatus
  hasData: boolean
  asOf: string | null
  stale: boolean
  players: PlayerFieldView[]
  playtime: PlaytimeTileView | null
  playersChart: ChartPoint[]
  activityTitle: string
  activity: ChartPoint[]
  groups: MetricGroupView[]
  distributions: DistributionView[]
  about: AboutEntryView[]
}