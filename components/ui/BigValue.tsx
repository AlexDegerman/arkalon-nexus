import type { MetricKind } from '@/constants/metrics'
import { TIER_THRESHOLDS, COUNT_TIERS } from '@/constants/tiers'
import {
  formatCount,
  formatExact,
  getAmountColor,
  parseBigInt
} from '@/lib/format'

const EXACT_TITLE_MIN = 1_000_000n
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
    if (amount >= EXACT_TITLE_MIN && amount < EXACT_TITLE_MAX) {
      title = formatExact(amount)
    }
    // Game currencies keep the Labs ladder; counts and hours use the compressed one
    tier = getAmountColor(
      amount,
      kind === 'bigint' ? TIER_THRESHOLDS : COUNT_TIERS
    )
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
