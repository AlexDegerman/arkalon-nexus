import Link from 'next/link'
import { APPS } from '@/constants/apps'
import { StatusDot, statusLabel } from '@/components/ui/StatusDot'
import type { AppChipView } from '@/types/stats'

export function StatusChips({ chips }: { chips: AppChipView[] }) {
  return (
    <nav aria-label="App status" className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.slug}
          href={`/apps/${chip.slug}`}
          className="inline-flex items-center gap-2 rounded-full border border-border-default bg-bg-elevated px-3 py-1 text-xs transition-colors hover:border-border-accent"
        >
          <StatusDot status={chip.status} />
          <span className="text-text-primary">{APPS[chip.slug].name}</span>
          <span className="text-text-secondary">
            {statusLabel(chip.status)}
          </span>
        </Link>
      ))}
    </nav>
  )
}
