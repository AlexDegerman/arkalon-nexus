import { Info } from 'lucide-react'
import type { AboutEntryView } from '@/types/stats'

export function AboutSection({ entries }: { entries: AboutEntryView[] }) {
  if (entries.length === 0) return null

  return (
    <details className="panel group p-4">
      <summary className="label-mono flex cursor-pointer list-none items-center gap-2 text-(--glow)">
        <Info className="size-3.5" />
        About these numbers
        <span className="ml-auto text-text-muted group-open:hidden">Show</span>
        <span className="ml-auto hidden text-text-muted group-open:inline">
          Hide
        </span>
      </summary>
      <dl className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
        {entries.map((entry) => (
          <div key={entry.key}>
            <dt className="text-xs font-semibold text-text-primary">
              {entry.label}
            </dt>
            <dd className="text-xs text-text-muted">{entry.definition}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
