import type { MetricKind } from '@/constants/metrics'
import {
  formatCount,
  formatExact,
  getAmountColor,
  parseBigInt
} from '@/lib/format'

const TIER_MIN = 1_000_000n
const EXACT_TITLE_MAX = 10n ** 33n

interface BigValueProps {
  value: string
  kind?: MetricKind
  className?: string
}

export function BigValue({
  value,
  kind = 'count',
  className = ''
}: BigValueProps) {
  let text = value
  let tier = ''
  let title: string | undefined

  if (kind !== 'decimal') {
    const amount = parseBigInt(value)
    text = formatCount(amount)
    if (amount >= TIER_MIN && amount < EXACT_TITLE_MAX) {
      title = formatExact(amount)
    }
    if (kind === 'bigint' && amount >= TIER_MIN) {
      tier = getAmountColor(amount)
    }
  }

  return (
    <span title={title} className={`font-mono tabular-nums ${className}`}>
      <span key={text} className="animate-value-fade inline-block">
        {tier ? <span className={tier}>{text}</span> : text}
      </span>
      {kind === 'seconds' && <span className="ml-1 text-text-muted">h</span>}
    </span>
  )
}
