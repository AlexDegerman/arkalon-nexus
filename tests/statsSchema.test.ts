import { describe, expect, it } from 'vitest'
import { statsPayloadSchema } from '@/lib/statsSchema'
import { makePayload } from './fixtures'

describe('statsSchema', () => {
  it('accepts a valid payload', () => {
    const payload = makePayload('rps', {
      metrics: { matches_total: '12345' },
      distributions: { relics_by_rarity: { COMMON: 10, RARE: 2 } }
    })

    expect(statsPayloadSchema.safeParse(payload).success).toBe(true)
  })

  it('accepts null playtime and null player counts other than total', () => {
    const payload = makePayload('network', {
      playtime: null,
      players: {
        total: 0,
        active24h: null,
        active7d: null,
        new24h: null,
        new7d: null
      }
    })

    expect(statsPayloadSchema.safeParse(payload).success).toBe(true)
  })

  it('rejects an unknown top-level key', () => {
    const payload = { ...makePayload(), extra: true }
    expect(statsPayloadSchema.safeParse(payload).success).toBe(false)
  })

  it('rejects schemaVersion 2', () => {
    const payload = { ...makePayload(), schemaVersion: 2 }
    expect(statsPayloadSchema.safeParse(payload).success).toBe(false)
  })

  it('rejects an unknown app slug', () => {
    const payload = { ...makePayload(), app: 'farms' }
    expect(statsPayloadSchema.safeParse(payload).success).toBe(false)
  })

  it('rejects a negative or fractional players.total', () => {
    const neg = makePayload('rps', {
      players: {
        total: -1,
        active24h: null,
        active7d: null,
        new24h: null,
        new7d: null
      }
    })
    const frac = makePayload('rps', {
      players: {
        total: 1.5,
        active24h: null,
        active7d: null,
        new24h: null,
        new7d: null
      }
    })

    expect(statsPayloadSchema.safeParse(neg).success).toBe(false)
    expect(statsPayloadSchema.safeParse(frac).success).toBe(false)
  })

  it('rejects metric values with letters, exponents or a minus sign', () => {
    for (const bad of ['12a', '1e5', '-10']) {
      const payload = makePayload('rps', { metrics: { matches_total: bad } })
      expect(statsPayloadSchema.safeParse(payload).success).toBe(false)
    }
  })

  it('accepts a decimal metric string', () => {
    const payload = makePayload('daily', {
      metrics: { avg_score_recall: '84.25' }
    })
    expect(statsPayloadSchema.safeParse(payload).success).toBe(true)
  })

  it('rejects a metric value over 1200 characters', () => {
    const valid = makePayload('labs', {
      metrics: { rp_all_time_sum: '9'.repeat(1200) }
    })
    const tooLong = makePayload('labs', {
      metrics: { rp_all_time_sum: '9'.repeat(1201) }
    })

    expect(statsPayloadSchema.safeParse(valid).success).toBe(true)
    expect(statsPayloadSchema.safeParse(tooLong).success).toBe(false)
  })

  it('rejects metric keys with uppercase letters or dashes', () => {
    expect(
      statsPayloadSchema.safeParse(
        makePayload('rps', { metrics: { Matches: '1' } })
      ).success
    ).toBe(false)
    expect(
      statsPayloadSchema.safeParse(
        makePayload('rps', { metrics: { 'matches-total': '1' } })
      ).success
    ).toBe(false)
  })

  it('rejects a distribution bucket key over 32 characters', () => {
    const payload = makePayload('rps', {
      distributions: { relics_by_rarity: { ['a'.repeat(33)]: 1 } }
    })

    expect(statsPayloadSchema.safeParse(payload).success).toBe(false)
  })

  it('rejects a fractional activeSeconds', () => {
    const payload = makePayload('rps', {
      playtime: { activeSeconds: '12.5', trackedSince: '2026-12-10' }
    })

    expect(statsPayloadSchema.safeParse(payload).success).toBe(false)
  })

  it('rejects an invalid trackedSince date and an invalid generatedAt timestamp', () => {
    const badDate = makePayload('rps', {
      playtime: { activeSeconds: '10', trackedSince: '2026-13-40' }
    })
    const badTimestamp = makePayload('rps', {
      generatedAt: 'not-a-timestamp'
    })

    expect(statsPayloadSchema.safeParse(badDate).success).toBe(false)
    expect(statsPayloadSchema.safeParse(badTimestamp).success).toBe(false)
  })
})
