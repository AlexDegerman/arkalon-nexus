import { describe, expect, it } from 'vitest'
import {
  TRACKING_START,
  TRACKING_START_LABEL,
  isCountedSinceStart
} from '@/constants/tracking'
import { formatUtcShortDate } from '@/lib/format'

describe('tracking', () => {
  it('isCountedSinceStart is true for Network ai_queries_total and nickname_rerolls_total', () => {
    expect(isCountedSinceStart('network', 'ai_queries_total')).toBe(true)
    expect(isCountedSinceStart('network', 'nickname_rerolls_total')).toBe(true)
  })

  it('is false for other apps and keys', () => {
    expect(isCountedSinceStart('network', 'friendships_total')).toBe(false)
    expect(isCountedSinceStart('rps', 'ai_queries_total')).toBe(false)
  })

  it('TRACKING_START is a valid ISO date and TRACKING_START_LABEL matches it', () => {
    const parsed = new Date(`${TRACKING_START}T00:00:00.000Z`)
    expect(Number.isNaN(parsed.getTime())).toBe(false)
    expect(formatUtcShortDate(parsed)).toBe(TRACKING_START_LABEL)
  })
})
