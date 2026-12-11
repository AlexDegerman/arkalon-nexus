import { describe, expect, it } from 'vitest'
import { COUNT_TIERS } from '@/constants/tiers'
import {
  bigIntLog10,
  formatCompact,
  formatCount,
  formatExact,
  formatUtcClock,
  formatUtcMonthYear,
  formatUtcShortDate,
  getAmountColor,
  parseBigInt
} from '@/lib/format'

describe('format', () => {
  it('parseBigInt drops the decimal part', () => {
    expect(parseBigInt('123.9')).toBe(123n)
  })

  it('parseBigInt parses a 1001-digit string exactly', () => {
    const raw = `1${'0'.repeat(1000)}`
    expect(parseBigInt(raw)).toBe(10n ** 1000n)
  })

  it('formatExact groups thousands', () => {
    expect(formatExact(0n)).toBe('0')
    expect(formatExact(999n)).toBe('999')
    expect(formatExact(1_000n)).toBe('1,000')
    expect(formatExact(1_234_567n)).toBe('1,234,567')
  })

  it('formatCount keeps grouped digits below one million', () => {
    expect(formatCount(999_999n)).toBe('999,999')
  })

  it('formatCount switches to compact at one million', () => {
    expect(formatCount(1_000_000n)).toBe('1M')
  })

  it('formatCompact shows one decimal under 100 times the unit', () => {
    expect(formatCompact(1_500n)).toBe('1.5K')
    expect(formatCompact(12_300_000n)).toBe('12.3M')
  })

  it('formatCompact drops a zero tenth', () => {
    expect(formatCompact(2_000n)).toBe('2K')
    expect(formatCompact(2_050n)).toBe('2K')
  })

  it('formatCompact shows no decimal from 100 times the unit', () => {
    expect(formatCompact(100_500n)).toBe('100K')
    expect(formatCompact(999_900_000_000_000n)).toBe('999T')
  })

  it('formatCompact uses No at 10^30', () => {
    expect(formatCompact(10n ** 30n)).toBe('1No')
  })

  it('formatCompact switches to scientific at 10^33', () => {
    expect(formatCompact(10n ** 33n)).toBe('1.00e33')
  })

  it('scientific mantissa rounding carries into the exponent', () => {
    expect(formatCompact(10n ** 34n - 1n)).toBe('1.00e34')
  })

  it('formatCompact returns 0 for zero', () => {
    expect(formatCompact(0n)).toBe('0')
  })

  it('bigIntLog10 is exact below 10^15 and within 1e-6 of 1000 for 10^1000', () => {
    expect(bigIntLog10(1_000_000n)).toBe(6)
    expect(bigIntLog10(10n ** 14n)).toBe(14)
    expect(Math.abs(bigIntLog10(10n ** 1000n) - 1000)).toBeLessThan(1e-6)
  })

  it('bigIntLog10 returns 0 for zero and negative values', () => {
    expect(bigIntLog10(0n)).toBe(0)
    expect(bigIntLog10(-42n)).toBe(0)
  })

  it('getAmountColor with the default ladder', () => {
    expect(getAmountColor(999n)).toBe('')
    expect(getAmountColor(1_000n)).toBe('g-k1')
    expect(getAmountColor(10n ** 162n)).toBe('g-tqgs')
  })

  it('getAmountColor with COUNT_TIERS', () => {
    expect(getAmountColor(9n, COUNT_TIERS)).toBe('')
    expect(getAmountColor(10n, COUNT_TIERS)).toBe('g-k1')
    expect(getAmountColor(2_500n, COUNT_TIERS)).toBe('g-b2')
    expect(getAmountColor(100_000_000n, COUNT_TIERS)).toBe('g-tqgs')
  })

  it('formatUtcClock returns HH:MM in UTC', () => {
    expect(formatUtcClock(new Date('2026-12-10T09:05:42.000Z'))).toBe('09:05')
  })

  it('formatUtcShortDate returns Dec 10 for 2026-12-10 in UTC', () => {
    expect(formatUtcShortDate(new Date('2026-12-10T23:59:59.000Z'))).toBe(
      'Dec 10'
    )
  })

  it('formatUtcMonthYear returns Dec 2026 for 2026-12-10', () => {
    expect(formatUtcMonthYear('2026-12-10')).toBe('Dec 2026')
  })
})
