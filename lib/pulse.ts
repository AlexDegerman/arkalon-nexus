import { PULSE_LINES, type PulseSource } from '@/constants/metrics'
import { formatUtcClock, parseBigInt } from '@/lib/format'
import type { PulseLineView } from '@/types/stats'

const HOUR_MS = 3_600_000
const MAX_LINES = 20

export interface PulseSnapshot {
  app_slug: string
  bucket: Date
  players_total: string
  metrics: Record<string, string>
}

function readValue(
  snapshot: PulseSnapshot,
  source: PulseSource
): string | undefined {
  return source.kind === 'players'
    ? snapshot.players_total
    : snapshot.metrics[source.key]
}

// Snapshots arrive ordered by bucket ascending
export function buildPulse(
  snapshots: PulseSnapshot[],
  now: number
): PulseLineView[] {
  const byApp = new Map<string, PulseSnapshot[]>()
  for (const snapshot of snapshots) {
    const series = byApp.get(snapshot.app_slug) ?? []
    series.push(snapshot)
    byApp.set(snapshot.app_slug, series)
  }

  const found: { at: number; line: PulseLineView }[] = []

  PULSE_LINES.forEach((def, index) => {
    const series = byApp.get(def.app) ?? []

    for (let i = 1; i < series.length; i++) {
      const previous = series[i - 1]
      const current = series[i]
      const at = current.bucket.getTime()

      if (at - previous.bucket.getTime() !== HOUR_MS) continue
      if (at < now - 24 * HOUR_MS) continue

      const before = readValue(previous, def.source)
      const after = readValue(current, def.source)
      if (before === undefined || after === undefined) continue

      const delta = parseBigInt(after) - parseBigInt(before)
      if (delta <= 0n) continue

      const template = delta === 1n ? def.singular : def.template
      const [prefix = '', suffix = ''] = template.split('{n}')

      found.push({
        at,
        line: {
          key: `${def.app}-${index}-${at}`,
          app: def.app,
          time: `${formatUtcClock(current.bucket)} UTC`,
          prefix,
          delta: delta.toString(),
          suffix
        }
      })
    }
  })

  return found
    .sort((a, b) => b.at - a.at)
    .slice(0, MAX_LINES)
    .map((entry) => entry.line)
}
