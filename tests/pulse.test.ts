import { describe, expect, it } from 'vitest'
import { buildPulse, type PulseSnapshot } from '@/lib/pulse'

const HOUR_MS = 3_600_000
const NOW = Date.parse('2026-12-11T12:00:00.000Z')

function snap(
  app_slug: string,
  hoursAgo: number,
  metrics: Record<string, string> = {},
  players_total = '100'
): PulseSnapshot {
  return {
    app_slug,
    bucket: new Date(NOW - hoursAgo * HOUR_MS),
    players_total,
    metrics
  }
}

describe('pulse', () => {
  it('reports the increase between two consecutive hourly snapshots', () => {
    const lines = buildPulse(
      [
        snap('rps', 2, { predictions_total: '100' }),
        snap('rps', 1, { predictions_total: '145' })
      ],
      NOW
    )

    expect(lines).toHaveLength(1)
    expect(lines[0].delta).toBe('45')
  })

  it('skips pairs whose buckets are not exactly one hour apart', () => {
    const lines = buildPulse(
      [
        snap('rps', 3, { predictions_total: '100' }),
        snap('rps', 1, { predictions_total: '150' })
      ],
      NOW
    )

    expect(lines).toEqual([])
  })

  it('skips pairs older than 24 hours before now', () => {
    const tooOld = new Date(NOW - 24 * HOUR_MS - 1)
    const beforeOld = new Date(tooOld.getTime() - HOUR_MS)
    const lines = buildPulse(
      [
        {
          app_slug: 'rps',
          bucket: beforeOld,
          players_total: '10',
          metrics: { predictions_total: '100' }
        },
        {
          app_slug: 'rps',
          bucket: tooOld,
          players_total: '10',
          metrics: { predictions_total: '120' }
        }
      ],
      NOW
    )

    expect(lines).toEqual([])
  })

  it('skips zero and negative changes', () => {
    const lines = buildPulse(
      [
        snap('rps', 3, { predictions_total: '100' }),
        snap('rps', 2, { predictions_total: '100' }),
        snap('rps', 1, { predictions_total: '90' })
      ],
      NOW
    )

    expect(lines).toEqual([])
  })

  it('the players source reads players_total', () => {
    const lines = buildPulse(
      [snap('network', 2, {}, '100'), snap('network', 1, {}, '112')],
      NOW
    )

    expect(lines).toHaveLength(1)
    expect(lines[0].delta).toBe('12')
  })

  it('skips a pair when the metric is missing on either side', () => {
    const lines = buildPulse(
      [
        snap('rps', 3, {}),
        snap('rps', 2, { predictions_total: '100' }),
        snap('rps', 1, {})
      ],
      NOW
    )

    expect(lines).toEqual([])
  })

  it('splits the template into prefix and suffix around {n}', () => {
    const lines = buildPulse(
      [
        snap('rps', 2, { predictions_total: '10' }),
        snap('rps', 1, { predictions_total: '15' })
      ],
      NOW
    )

    expect(lines[0].prefix).toBe('+')
    expect(lines[0].suffix).toBe(' predictions in RPS League')
  })

  it('orders lines newest first across apps', () => {
    const lines = buildPulse(
      [
        snap('network', 3, {}, '10'),
        snap('network', 2, {}, '15'),
        snap('daily', 2, { attempts_total: '20' }),
        snap('daily', 1, { attempts_total: '30' })
      ],
      NOW
    )

    expect(lines.map((line) => line.app)).toEqual(['daily', 'network'])
  })

  it('caps the result at 20 lines', () => {
    const snapshots: PulseSnapshot[] = []
    for (let h = 23; h >= 0; h--) {
      snapshots.push(
        snap('rps', h, { predictions_total: String((24 - h) * 10) })
      )
    }

    expect(buildPulse(snapshots, NOW)).toHaveLength(20)
  })

  it('builds key as app-index-bucketMs and time as HH:MM UTC', () => {
    const bucket = new Date(NOW - HOUR_MS)
    const lines = buildPulse(
      [
        snap('rps', 2, { predictions_total: '10' }),
        snap('rps', 1, { predictions_total: '20' })
      ],
      NOW
    )

    expect(lines[0].key).toBe(`rps-1-${bucket.getTime()}`)
    expect(lines[0].time).toBe('11:00 UTC')
  })

  it('keeps changes beyond Number.MAX_SAFE_INTEGER exact in delta', () => {
    const lines = buildPulse(
      [
        snap('rps', 2, { predictions_total: '9007199254740991' }),
        snap('rps', 1, { predictions_total: '18014398509481984' })
      ],
      NOW
    )

    expect(lines[0].delta).toBe('9007199254740993')
  })

  it('ignores snapshots of apps that have no pulse lines', () => {
    const lines = buildPulse(
      [
        snap('unknown_app', 2, { predictions_total: '10' }, '10'),
        snap('unknown_app', 1, { predictions_total: '20' }, '20')
      ],
      NOW
    )

    expect(lines).toEqual([])
  })
})
