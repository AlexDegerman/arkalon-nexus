import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MILESTONE_LADDER } from '@/constants/milestones'
import { makePayload } from './fixtures'

const query = vi.fn()
vi.mock('@/lib/db', () => ({ getPool: () => ({ query }) }))

import { computeEcosystem, recordMilestones } from '@/lib/milestones'

describe('milestones', () => {
  beforeEach(() => {
    query.mockReset()
  })

  it('MILESTONE_LADDER starts with 100, 250, 500', () => {
    expect(MILESTONE_LADDER.slice(0, 3)).toEqual([100n, 250n, 500n])
  })

  it('MILESTONE_LADDER is strictly ascending, ends at 10^12 and has 31 rungs', () => {
    for (let i = 1; i < MILESTONE_LADDER.length; i++) {
      expect(MILESTONE_LADDER[i]).toBeGreaterThan(MILESTONE_LADDER[i - 1])
    }
    expect(MILESTONE_LADDER[MILESTONE_LADDER.length - 1]).toBe(10n ** 12n)
    expect(MILESTONE_LADDER).toHaveLength(31)
  })

  it('computeEcosystem takes unique players from the portal only', () => {
    const totals = computeEcosystem({
      network: makePayload('network', {
        players: {
          total: 420,
          active24h: 10,
          active7d: 20,
          new24h: 1,
          new7d: 2
        }
      }),
      rps: makePayload('rps', {
        players: {
          total: 999,
          active24h: 10,
          active7d: 20,
          new24h: 1,
          new7d: 2
        }
      })
    })

    expect(totals.uniquePlayers).toBe(420)
  })

  it('computeEcosystem sums game playtime and ignores portal playtime', () => {
    const totals = computeEcosystem({
      network: makePayload('network', {
        playtime: { activeSeconds: '999999', trackedSince: '2026-12-10' }
      }),
      rps: makePayload('rps', {
        playtime: { activeSeconds: '3600', trackedSince: '2026-12-10' }
      }),
      daily: makePayload('daily', {
        playtime: { activeSeconds: '7200', trackedSince: '2026-12-10' }
      })
    })

    expect(totals.collectiveSeconds).toBe(10_800n)
  })

  it('computeEcosystem returns nulls with no payloads or no playtime', () => {
    expect(computeEcosystem({})).toEqual({
      uniquePlayers: null,
      collectiveSeconds: null
    })

    expect(
      computeEcosystem({
        rps: makePayload('rps', { playtime: null })
      })
    ).toEqual({
      uniquePlayers: null,
      collectiveSeconds: null
    })
  })

  it('recordMilestones inserts only rungs at or below the value', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ has_rows: true }] })
      .mockResolvedValueOnce({ rows: [] })

    await recordMilestones({
      rps: makePayload('rps', { metrics: { matches_total: '500' } })
    })

    const insertCall = query.mock.calls[1]
    expect(insertCall[1][2]).toEqual(['100', '250', '500'])
  })

  it('inserts with backfilled = true when the metric has no rows yet', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ has_rows: false }] })
      .mockResolvedValueOnce({ rows: [] })

    await recordMilestones({
      rps: makePayload('rps', { metrics: { matches_total: '100' } })
    })

    expect(query.mock.calls[1][1][4]).toBe(true)
  })

  it('inserts with backfilled = false when rows already exist', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ has_rows: true }] })
      .mockResolvedValueOnce({ rows: [] })

    await recordMilestones({
      rps: makePayload('rps', { metrics: { matches_total: '100' } })
    })

    expect(query.mock.calls[1][1][4]).toBe(false)
  })

  it('labels use the template with formatCount', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ has_rows: true }] })
      .mockResolvedValueOnce({ rows: [] })

    await recordMilestones({
      rps: makePayload('rps', { metrics: { matches_total: '2500000' } })
    })

    const labels = query.mock.calls[1][1][3] as string[]
    expect(labels).toContain('RPS League passed 2,500 matches')
    expect(labels).toContain('RPS League passed 2.5M matches')
  })

  it('ecosystem hours are whole hours from seconds (floor)', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ has_rows: false }] })
      .mockResolvedValueOnce({ rows: [] })

    await recordMilestones({
      rps: makePayload('rps', {
        playtime: {
          activeSeconds: String(250 * 3600 - 1),
          trackedSince: '2026-12-10'
        }
      })
    })

    const thresholds = query.mock.calls[1][1][2] as string[]
    expect(thresholds).toEqual(['100'])
  })

  it('makes no queries for a metric that is missing or below the first rung', async () => {
    await recordMilestones({
      rps: makePayload('rps', {
        playtime: null,
        metrics: { matches_total: '99' }
      })
    })

    expect(query).not.toHaveBeenCalled()
  })

  it('floors decimal metric strings before comparing', async () => {
    await recordMilestones({
      rps: makePayload('rps', {
        playtime: null,
        metrics: { matches_total: '99.9' }
      })
    })
    expect(query).not.toHaveBeenCalled()

    query
      .mockResolvedValueOnce({ rows: [{ has_rows: false }] })
      .mockResolvedValueOnce({ rows: [] })

    await recordMilestones({
      rps: makePayload('rps', {
        playtime: null,
        metrics: { matches_total: '100.9' }
      })
    })

    expect(query.mock.calls[1][1][2]).toEqual(['100'])
  })

  it('a failing query for one definition is logged and the others still run', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    query
      .mockRejectedValueOnce(new Error('db failure'))
      .mockResolvedValueOnce({ rows: [{ has_rows: false }] })
      .mockResolvedValueOnce({ rows: [] })

    await recordMilestones({
      rps: makePayload('rps', {
        playtime: null,
        metrics: {
          matches_total: '100',
          predictions_total: '100'
        }
      })
    })

    expect(errorSpy).toHaveBeenCalledTimes(1)
    expect(query).toHaveBeenCalledTimes(3)
    errorSpy.mockRestore()
  })
})
