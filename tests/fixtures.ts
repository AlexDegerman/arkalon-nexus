import type { AppSlug } from '@/constants/apps'
import type { StatsPayload } from '@/types/stats'

export function makePayload(
  slug: AppSlug = 'rps',
  overrides: Partial<StatsPayload> = {}
): StatsPayload {
  return {
    schemaVersion: 1,
    app: slug,
    generatedAt: '2026-12-10T12:00:00.000Z',
    players: {
      total: 100,
      active24h: 25,
      active7d: 50,
      new24h: 5,
      new7d: 15
    },
    playtime:
      slug === 'network'
        ? null
        : {
            activeSeconds: '36000',
            trackedSince: '2026-12-10'
          },
    metrics: {},
    distributions: {},
    ...overrides
  }
}
