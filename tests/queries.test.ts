import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearView } from '@/lib/viewCache'
import { makePayload } from './fixtures'

const query = vi.fn()
vi.mock('@/lib/db', () => ({ getPool: () => ({ query }) }))

import { getAppDetail, getOverview } from '@/lib/queries'

const NOW = new Date('2026-12-10T12:00:00.000Z')

interface SqlFixture {
  statuses?: unknown[]
  dayRows?: unknown[]
  hourRows?: unknown[]
  milestones?: unknown[]
}

function mockSql(fixture: SqlFixture = {}) {
  query.mockImplementation(async (sql: string) => {
    const text = String(sql)
    if (text.includes('FROM app_status')) {
      return { rows: fixture.statuses ?? [] }
    }
    if (text.includes("granularity = 'day'")) {
      return { rows: fixture.dayRows ?? [] }
    }
    if (text.includes("granularity = 'hour'")) {
      return { rows: fixture.hourRows ?? [] }
    }
    if (text.includes('FROM milestones')) {
      return { rows: fixture.milestones ?? [] }
    }
    return { rows: [] }
  })
}

describe('queries', () => {
  beforeEach(() => {
    clearView()
    query.mockReset()
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('the overview has hasData: false with no status rows', async () => {
    mockSql()
    const overview = await getOverview()

    expect(overview.hasData).toBe(false)
    expect(overview.updatedAt).toBeNull()
    expect(overview.hero).toBeNull()
  })

  it('a card without a payload has hasData: false and status offline', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'network',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('network'),
          payload_at: NOW
        }
      ]
    })

    const overview = await getOverview()
    const rpsCard = overview.cards.find((card) => card.slug === 'rps')

    expect(rpsCard?.hasData).toBe(false)
    expect(rpsCard?.status).toBe('offline')
  })

  it('a card is marked stale when its payload is older than 15 minutes', async () => {
    const sixteenMinAgo = new Date(NOW.getTime() - 16 * 60 * 1000)
    mockSql({
      statuses: [
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('rps'),
          payload_at: sixteenMinAgo
        }
      ]
    })

    const overview = await getOverview()
    const rpsCard = overview.cards.find((card) => card.slug === 'rps')

    expect(rpsCard?.stale).toBe(true)
  })

  it('card hero metrics follow the registry order and skip keys missing from the payload', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('rps', {
            metrics: {
              points_in_circulation: '999',
              matches_total: '50'
            }
          }),
          payload_at: NOW
        }
      ]
    })

    const overview = await getOverview()
    const rpsCard = overview.cards.find((card) => card.slug === 'rps')

    expect(rpsCard?.heroMetrics.map((m) => m.key)).toEqual([
      'matches_total',
      'points_in_circulation'
    ])
  })

  it('activity reports hours added between consecutive daily snapshots, rounded to 0.1 h and dated by the earlier day', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('rps'),
          payload_at: NOW
        }
      ],
      dayRows: [
        {
          app_slug: 'rps',
          bucket: new Date('2026-12-08T00:00:00.000Z'),
          players_total: '10',
          active_seconds: '3600'
        },
        {
          app_slug: 'rps',
          bucket: new Date('2026-12-09T00:00:00.000Z'),
          players_total: '12',
          active_seconds: '5580'
        }
      ]
    })

    const overview = await getOverview()
    const rpsCard = overview.cards.find((card) => card.slug === 'rps')

    expect(rpsCard?.activity).toEqual([{ date: '2026-12-08', value: 0.6 }])
  })

  it('activity skips day gaps and negative changes', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('rps'),
          payload_at: NOW
        }
      ],
      dayRows: [
        {
          app_slug: 'rps',
          bucket: new Date('2026-12-06T00:00:00.000Z'),
          players_total: '10',
          active_seconds: '10000'
        },
        {
          app_slug: 'rps',
          bucket: new Date('2026-12-08T00:00:00.000Z'),
          players_total: '12',
          active_seconds: '20000'
        },
        {
          app_slug: 'rps',
          bucket: new Date('2026-12-09T00:00:00.000Z'),
          players_total: '12',
          active_seconds: '15000'
        }
      ]
    })

    const overview = await getOverview()
    const rpsCard = overview.cards.find((card) => card.slug === 'rps')

    expect(rpsCard?.activity).toEqual([])
  })

  it('the Network card activity counts new players since Network has no playtime', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'network',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('network'),
          payload_at: NOW
        }
      ],
      dayRows: [
        {
          app_slug: 'network',
          bucket: new Date('2026-12-08T00:00:00.000Z'),
          players_total: '100',
          active_seconds: null
        },
        {
          app_slug: 'network',
          bucket: new Date('2026-12-09T00:00:00.000Z'),
          players_total: '118',
          active_seconds: null
        }
      ]
    })

    const overview = await getOverview()
    const networkCard = overview.cards.find((card) => card.slug === 'network')

    expect(networkCard?.activityTitle).toContain('New players')
    expect(networkCard?.activity).toEqual([{ date: '2026-12-08', value: 18 }])
  })

  it('the hero shows unique players from the portal, collective hours, games live and days since FIRST_LAUNCH_DATE', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'network',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('network', {
            players: {
              total: 500,
              active24h: 40,
              active7d: 120,
              new24h: 3,
              new7d: 14
            }
          }),
          payload_at: NOW
        },
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('rps', {
            playtime: { activeSeconds: '7200', trackedSince: '2026-12-10' }
          }),
          payload_at: NOW
        },
        {
          app_slug: 'daily',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('daily', {
            playtime: { activeSeconds: '3600', trackedSince: '2026-12-10' }
          }),
          payload_at: NOW
        }
      ]
    })

    const overview = await getOverview()

    expect(overview.hero).toEqual({
      uniquePlayers: '500',
      newPlayers7d: '14',
      collectiveHours: '3',
      gamesWithPlaytime: 2,
      gamesLive: 2,
      daysSinceFirstLaunch: 251
    })
  })

  it('the hero is null without a portal payload', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('rps'),
          payload_at: NOW
        }
      ]
    })

    const overview = await getOverview()
    expect(overview.hero).toBeNull()
  })

  it('playtime split shares sum to 1 within 0.001 and a zero total gives share 0', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('rps', {
            playtime: { activeSeconds: '10000', trackedSince: '2026-12-10' }
          }),
          payload_at: NOW
        },
        {
          app_slug: 'daily',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('daily', {
            playtime: { activeSeconds: '20000', trackedSince: '2026-12-10' }
          }),
          payload_at: NOW
        }
      ]
    })

    const overview = await getOverview()
    const sum = overview.playtimeSplit.reduce((acc, s) => acc + s.share, 0)
    expect(Math.abs(sum - 1)).toBeLessThan(0.001)

    clearView()
    mockSql({
      statuses: [
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('rps', {
            playtime: { activeSeconds: '0', trackedSince: '2026-12-10' }
          }),
          payload_at: NOW
        }
      ]
    })

    const zeroOverview = await getOverview()
    expect(zeroOverview.playtimeSplit[0].share).toBe(0)
  })

  it('updatedAt is the latest last_checked_at', async () => {
    const earlier = new Date('2026-12-10T11:50:00.000Z')
    const latest = new Date('2026-12-10T11:58:00.000Z')
    mockSql({
      statuses: [
        {
          app_slug: 'network',
          status: 'online',
          last_checked_at: earlier,
          payload: makePayload('network'),
          payload_at: earlier
        },
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: latest,
          payload: makePayload('rps'),
          payload_at: latest
        }
      ]
    })

    const overview = await getOverview()
    expect(overview.updatedAt).toBe(latest.toISOString())
  })

  it('the detail view converts seconds metrics to whole hours', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'labs',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('labs', {
            metrics: { offline_seconds_total: '7260' }
          }),
          payload_at: NOW
        }
      ]
    })

    const detail = await getAppDetail('labs')
    const metric = detail.groups[0].metrics.find(
      (m) => m.key === 'offline_seconds_total'
    )

    expect(metric?.value).toBe('2')
  })

  it('distribution buckets of 1 or 2 are flagged small and max is at least 1', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'labs',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('labs', {
            distributions: {
              deepest_prestige: { none: 0, t1: 1, t2: 2, t3: 0 },
              players_by_era: {}
            }
          }),
          payload_at: NOW
        }
      ]
    })

    const detail = await getAppDetail('labs')
    const prestige = detail.distributions.find(
      (d) => d.key === 'deepest_prestige'
    )
    const eras = detail.distributions.find((d) => d.key === 'players_by_era')

    expect(prestige?.buckets.find((b) => b.key === 'none')?.small).toBe(false)
    expect(prestige?.buckets.find((b) => b.key === 't1')?.small).toBe(true)
    expect(prestige?.buckets.find((b) => b.key === 't2')?.small).toBe(true)
    expect(eras?.max).toBe(1)
  })

  it('average playtime appears only for apps with averagePlaytime with one decimal', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'daily',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('daily', {
            players: {
              total: 4,
              active24h: 2,
              active7d: 3,
              new24h: 1,
              new7d: 1
            },
            playtime: { activeSeconds: '18000', trackedSince: '2026-12-10' }
          }),
          payload_at: NOW
        },
        {
          app_slug: 'rps',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('rps', {
            players: {
              total: 4,
              active24h: 2,
              active7d: 3,
              new24h: 1,
              new7d: 1
            },
            playtime: { activeSeconds: '18000', trackedSince: '2026-12-10' }
          }),
          payload_at: NOW
        }
      ]
    })

    const dailyDetail = await getAppDetail('daily')
    const rpsDetail = await getAppDetail('rps')

    expect(dailyDetail.playtime?.averageHours).toBe('1.2')
    expect(rpsDetail.playtime?.averageHours).toBeNull()
  })

  it('about entries cover players, playtime, every shown metric and every distribution', async () => {
    mockSql({
      statuses: [
        {
          app_slug: 'daily',
          status: 'online',
          last_checked_at: NOW,
          payload: makePayload('daily', {
            metrics: { attempts_total: '50' },
            distributions: { score_bands: { '100': 5 } }
          }),
          payload_at: NOW
        }
      ]
    })

    const detail = await getAppDetail('daily')
    const keys = detail.about.map((entry) => entry.key)

    expect(keys).toContain('player:total')
    expect(keys).toContain('playtime')
    expect(keys).toContain('average_playtime')
    expect(keys).toContain('metric:attempts_total')
    expect(keys).toContain('distribution:score_bands')
  })

  it('milestones map observed_at to an ISO string', async () => {
    const observed = new Date('2026-12-10T08:15:00.000Z')
    mockSql({
      milestones: [
        {
          id: '1',
          label: 'RPS League passed 100 matches',
          backfilled: false,
          observed_at: observed
        }
      ]
    })

    const overview = await getOverview()
    expect(overview.milestones[0].observedAt).toBe(observed.toISOString())
  })
})
