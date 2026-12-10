import Link from 'next/link'
import { APPS, type AppSlug } from '@/constants/apps'
import { APP_STYLES } from '@/constants/appStyles'
import { StatusDot, statusLabel } from '@/components/ui/StatusDot'
import type { AppChipView } from '@/types/stats'

interface StatusChipsProps {
  chips: AppChipView[]
  active?: AppSlug
}

export function StatusChips({ chips, active }: StatusChipsProps) {
  return (
    <nav aria-label="Apps" className="flex flex-wrap gap-1.5 sm:gap-2">
      {chips.map((chip) => {
        const status = statusLabel(chip.status)
        const isActive = chip.slug === active
        const glow = APP_STYLES[chip.slug].glow
        return (
          <Link
            key={chip.slug}
            href={`/apps/${chip.slug}`}
            title={`${APPS[chip.slug].name}: ${status}`}
            aria-label={`${APPS[chip.slug].name}: ${status}`}
            aria-current={isActive ? 'page' : undefined}
            className="pill"
            style={
              isActive
                ? {
                    borderColor: glow,
                    color: glow,
                    boxShadow: `0 0 12px -4px ${glow}`
                  }
                : undefined
            }
          >
            <StatusDot status={chip.status} />
            {APP_STYLES[chip.slug].short}
          </Link>
        )
      })}
    </nav>
  )
}
