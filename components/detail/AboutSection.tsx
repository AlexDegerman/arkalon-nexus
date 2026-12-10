import type { AboutEntryView } from '@/types/stats'

export function AboutSection({ entries }: { entries: AboutEntryView[] }) {
  if (entries.length === 0) return null

  return (
    <details className="rounded-lg border border-border-default bg-bg-elevated p-4">
      <summary className="cursor-pointer text-xs font-semibold tracking-wider text-text-secondary uppercase">
        About these numbers
      </summary>
      <dl className="mt-4 flex flex-col gap-3">
        {entries.map((entry) => (
          <div key={entry.key}>
            <dt className="text-sm text-text-primary">{entry.label}</dt>
            <dd className="text-xs text-text-secondary">{entry.definition}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
