import 'server-only'
import { APP_SLUGS, APPS, type AppSlug } from '@/constants/apps'
import {
  MILESTONE_DEFS,
  MILESTONE_LADDER,
  type MilestoneDef
} from '@/constants/milestones'
import { getPool } from '@/lib/db'
import { formatCount, parseBigInt } from '@/lib/format'
import type { StatsPayload } from '@/types/stats'

export type PayloadMap = Partial<Record<AppSlug, StatsPayload>>

export interface EcosystemTotals {
  uniquePlayers: number | null
  collectiveSeconds: bigint | null
}

// Shared with lib/queries.ts so hero values and milestones never diverge
export function computeEcosystem(payloads: PayloadMap): EcosystemTotals {
  let uniquePlayers: number | null = null
  let collectiveSeconds: bigint | null = null

  for (const slug of APP_SLUGS) {
    const payload = payloads[slug]
    if (!payload) continue

    const kind: string = APPS[slug].kind
    if (kind === 'portal') {
      uniquePlayers = payload.players.total
    }
    if (kind === 'game' && payload.playtime) {
      collectiveSeconds =
        (collectiveSeconds ?? 0n) + BigInt(payload.playtime.activeSeconds)
    }
  }

  return { uniquePlayers, collectiveSeconds }
}

function ecosystemValues(
  totals: EcosystemTotals
): Record<string, bigint | null> {
  return {
    unique_players:
      totals.uniquePlayers === null ? null : BigInt(totals.uniquePlayers),
    collective_playtime_hours:
      totals.collectiveSeconds === null
        ? null
        : totals.collectiveSeconds / 3600n
  }
}

function resolveValue(
  def: MilestoneDef,
  payloads: PayloadMap,
  ecosystem: Record<string, bigint | null>
): bigint | null {
  if (def.scope === 'ecosystem') {
    return ecosystem[def.metricKey] ?? null
  }
  const raw = payloads[def.scope]?.metrics[def.metricKey]
  return raw === undefined ? null : parseBigInt(raw)
}

async function recordForDef(def: MilestoneDef, value: bigint): Promise<void> {
  const crossed = MILESTONE_LADDER.filter((rung) => rung <= value)
  if (crossed.length === 0) return

  const pool = getPool()
  const existing = await pool.query<{ has_rows: boolean }>(
    `
    SELECT
      EXISTS (
        SELECT 1
        FROM milestones
        WHERE scope = $1
          AND metric_key = $2
      ) AS has_rows
    `,
    [def.scope, def.metricKey]
  )
  const backfilled = !existing.rows[0].has_rows

  await pool.query(
    `
    INSERT INTO milestones (
      scope,
      metric_key,
      threshold,
      label,
      backfilled
    )
    SELECT
      $1::varchar,
      $2::varchar,
      t.threshold,
      t.label,
      $5::boolean
    FROM unnest(
      $3::bigint[],
      $4::text[]
    ) AS t(threshold, label)
    ON CONFLICT (scope, metric_key, threshold) DO NOTHING
    `,
    [
      def.scope,
      def.metricKey,
      crossed.map((rung) => rung.toString()),
      crossed.map((rung) =>
        def.template.replace('{n}', formatCount(rung, 'suffix'))
      ),
      backfilled
    ]
  )
}

export async function recordMilestones(payloads: PayloadMap): Promise<void> {
  const ecosystem = ecosystemValues(computeEcosystem(payloads))

  for (const def of MILESTONE_DEFS) {
    const value = resolveValue(def, payloads, ecosystem)
    if (value === null) continue

    try {
      await recordForDef(def, value)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'unknown error'
      console.error(
        `[milestones] ${def.scope}/${def.metricKey} failed`,
        message
      )
    }
  }
}
