import { TIER_THRESHOLDS } from '@/constants/tiers'

export type NotationMode = 'suffix' | 'scientific'

const DECIMAL_PRECISION = 2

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

// Compact suffix notation using short tier symbols across all 57 tiers
const COMPACT_TIERS: readonly [bigint, string][] = [
  [10n ** 162n, 'Tqgs'],
  [10n ** 159n, 'Dqgs'],
  [10n ** 156n, 'Uqgs'],
  [10n ** 153n, 'Qg'],
  [10n ** 150n, 'Noqg'],
  [10n ** 147n, 'Ocqg'],
  [10n ** 144n, 'Spqg'],
  [10n ** 141n, 'Sxqg'],
  [10n ** 138n, 'Qnqg'],
  [10n ** 135n, 'Qqg'],
  [10n ** 132n, 'Tqg'],
  [10n ** 129n, 'Dqg'],
  [10n ** 126n, 'Uqg'],
  [10n ** 123n, 'Qag'],
  [10n ** 120n, 'Ntg'],
  [10n ** 117n, 'Otg'],
  [10n ** 114n, 'Stg'],
  [10n ** 111n, 'Str'],
  [10n ** 108n, 'Qntr'],
  [10n ** 105n, 'Qtr'],
  [10n ** 102n, 'Ttr'],
  [10n ** 99n, 'Dtr'],
  [10n ** 96n, 'Utr'],
  [10n ** 93n, 'Trg'],
  [10n ** 90n, 'Nvg'],
  [10n ** 87n, 'Ovg'],
  [10n ** 84n, 'Spv'],
  [10n ** 81n, 'Svg'],
  [10n ** 78n, 'Qiv'],
  [10n ** 75n, 'Qvg'],
  [10n ** 72n, 'Tvg'],
  [10n ** 69n, 'Dvg'],
  [10n ** 66n, 'Uvg'],
  [10n ** 63n, 'Vg'],
  [10n ** 60n, 'Nod'],
  [10n ** 57n, 'Ocd'],
  [10n ** 54n, 'Spd'],
  [10n ** 51n, 'Sxd'],
  [10n ** 48n, 'Qid'],
  [10n ** 45n, 'Qad'],
  [10n ** 42n, 'Td'],
  [10n ** 39n, 'Dd'],
  [10n ** 36n, 'Ud'],
  [10n ** 33n, 'Dc'],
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

export function formatPointsCompact(value: bigint): string {
  if (value < 0n) return '-' + formatPointsCompact(-value)
  if (value === 0n) return '0'

  if (currentNotation === 'scientific' || value >= 10n ** 168n) {
    return formatScientific(value)
  }

  for (const [threshold, symbol] of COMPACT_TIERS) {
    if (value >= threshold) {
      const whole = value / threshold
      // No decimal when whole part is 100+ (e.g. "123Qg", "500Vg")
      if (whole >= 1_000n) return formatScientific(value)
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

// Formats a Unix ms timestamp to a locale time string
export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatCount(value: bigint, notation: NotationMode): string {
  if (value < 1_000_000n) {
    return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }
  return formatCompact(value, notation)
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