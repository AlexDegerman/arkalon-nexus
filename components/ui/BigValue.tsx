'use client'

import { useUiStore } from '@/app/stores/uiStore'
import type { MetricKind } from '@/constants/metrics'
import { formatCount, getAmountColor, parseBigInt } from '@/lib/format'

const TIER_MIN = 1_000_000n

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
  const notation = useUiStore((state) => state.notation)

  let text = value
  let tier = ''

  if (kind !== 'decimal') {
    const amount = parseBigInt(value)
    text = formatCount(amount, notation)
    if (kind === 'bigint' && amount >= TIER_MIN) {
      tier = getAmountColor(amount)
    }
  }

  return (
    <span className={`font-mono tabular-nums ${tier} ${className}`}>
      <span key={text} className="animate-value-fade inline-block">
        {text}
      </span>
      {kind === 'seconds' && (
        <span className="ml-1 text-text-secondary">h</span>
      )}
    </span>
  )
}
