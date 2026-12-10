import { BigValue } from '@/components/ui/BigValue'
import type { PulseLineView } from '@/types/stats'

export function PulseFeed({ lines }: { lines: PulseLineView[] }) {
  if (lines.length === 0) {
    return (
      <p className="text-xs text-text-secondary">
        No activity recorded in the last 24 hours.
      </p>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {lines.map((line) => (
        <li key={line.key} className="flex gap-3 text-sm">
          <span className="w-20 shrink-0 font-mono text-xs text-text-secondary">
            {line.time}
          </span>
          <span className="text-text-primary">
            {line.prefix}
            <BigValue value={line.delta} />
            {line.suffix}
          </span>
        </li>
      ))}
    </ul>
  )
}
