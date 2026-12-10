import { TIER_THRESHOLDS } from '@/constants/tiers'

const DECIMAL_PRECISION = 2

// Suffixes stay readable up to No (10^30), larger values switch to scientific
const SCIENTIFIC_FROM = 10n ** 33n

const LOG10_2 = Math.LOG10E * Math.LN2

// Fast O(N) log10 approximation for arbitrary-size BigInts via hex conversion
export function bigIntLog10(value: bigint): number {
  if (value <= 0n) return 0
  if (value < 1_000_000_000_000_000n) return Math.log10(Number(value))

  const hex = value.toString(16)
  const sliceLen = Math.min(12, hex.length)
  const topBits = parseInt(hex.slice(0, sliceLen), 16)
  const remainingBits = (hex.length - sliceLen) * 4
  return Math.log10(topBits) + remainingBits * LOG10_2
}

const COMPACT_TIERS: readonly [bigint, string][] = [
  [10n ** 30n, 'No'],
  [10n ** 27n, 'Oc'],
  [10n ** 24n, 'Sp'],
  [10n ** 21n, 'Sx'],
  [10n ** 18n, 'Qi'],
  [10n ** 15n, 'Qa'],
  [10n ** 12n, 'T'],
  [10n ** 9n, 'B'],
  [10n ** 6n, 'M'],
  [1_000n, 'K']
]

export function formatCompact(value: bigint): string {
  if (value <= 0n) return '0'
  if (value >= SCIENTIFIC_FROM) return formatScientific(value)

  for (const [threshold, symbol] of COMPACT_TIERS) {
    if (value >= threshold) {
      const whole = value / threshold
      // No decimal when whole part is 100+ (e.g. "123Qa", "500Sx")
      if (whole >= 100n) return `${whole}${symbol}`
      // One decimal place for values under 100x the threshold
      const unit = threshold / 10n
      const tenth = unit > 0n ? (value % threshold) / unit : 0n
      return tenth > 0n ? `${whole}.${tenth}${symbol}` : `${whole}${symbol}`
    }
  }

  return value.toString()
}

function formatScientific(value: bigint): string {
  if (value < 1_000n) return value.toString()
  const log10Val = bigIntLog10(value)
  let exp = Math.floor(log10Val)
  let mantissaNum = Math.pow(10, log10Val - exp)
  let mantissa = mantissaNum.toFixed(DECIMAL_PRECISION)
  if (parseFloat(mantissa) >= 10) {
    mantissaNum /= 10
    exp += 1
    mantissa = mantissaNum.toFixed(DECIMAL_PRECISION)
  }
  return `${mantissa}e${exp}`
}

export function getAmountColor(value: bigint): string {
  if (!TIER_THRESHOLDS.length) return ''

  // Highest threshold matching takes precedence
  for (let i = 0; i < TIER_THRESHOLDS.length; i++) {
    if (value >= TIER_THRESHOLDS[i].min) {
      return TIER_THRESHOLDS[i].cls
    }
  }

  return ''
}

export function formatExact(value: bigint): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

export function formatCount(value: bigint): string {
  if (value < 1_000_000n) return formatExact(value)
  return formatCompact(value)
}

export function parseBigInt(value: string): bigint {
  return BigInt(value.split('.')[0])
}

export function formatUtcClock(date: Date): string {
  return date.toISOString().slice(11, 16)
}

export function formatUtcShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  })
}

export function formatUtcMonthYear(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  })
}
