import Link from 'next/link'
import { APPS } from '@/constants/apps'
import { APP_STYLES } from '@/constants/appStyles'
import { StatusDot, statusLabel } from '@/components/ui/StatusDot'
import type { AppChipView } from '@/types/stats'

export function StatusChips({ chips }: { chips: AppChipView[] }) {
  return (
    <nav aria-label="App status" className="flex flex-wrap gap-2">
      {chips.map((chip) => {
        const status = statusLabel(chip.status)
        return (
          <Link
            key={chip.slug}
            href={`/apps/${chip.slug}`}
            title={`${APPS[chip.slug].name}: ${status}`}
            aria-label={`${APPS[chip.slug].name}: ${status}`}
            className="pill"
          >
            <StatusDot status={chip.status} />
            {APP_STYLES[chip.slug].short}
          </Link>
        )
      })}
    </nav>
  )
}
