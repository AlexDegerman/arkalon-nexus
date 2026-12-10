import { CalendarDays, Clock, Gamepad2, Users } from 'lucide-react'
import type { ReactNode } from 'react'
import { FIRST_LAUNCH_DATE } from '@/constants/apps'
import { APP_STYLES } from '@/constants/appStyles'
import { BigValue } from '@/components/ui/BigValue'
import { formatUtcMonthYear } from '@/lib/format'
import type { HeroView, PlaytimeShareView } from '@/types/stats'

function Tile({
  icon,
  label,
  short,
  footer,
  children
}: {
  icon: ReactNode
  label: string
  short: string
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="panel flex min-w-0 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4">
      <div className="label-mono flex items-center gap-1.5 sm:gap-2">
        <span className="shrink-0 text-accent-nexus">{icon}</span>
        <span className="truncate sm:hidden">{short}</span>
        <span className="hidden truncate sm:inline">{label}</span>
      </div>
      <div className="num-glow text-xl font-bold text-text-primary sm:text-3xl">
        {children}
      </div>
      {footer && (
        <div className="text-[11px] text-text-muted sm:text-xs">{footer}</div>
      )}
    </div>
  )
}

function sharePercent(share: number): string {
  return share > 0 && share < 0.01 ? '<1%' : `${(share * 100).toFixed(0)}%`
}

function SplitBar({ shares }: { shares: PlaytimeShareView[] }) {
  if (shares.length === 0) return null

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="img"
        aria-label={shares
          .map(
            (share) =>
              `${APP_STYLES[share.slug].short} ${(share.share * 100).toFixed(0)} percent`
          )
          .join(', ')}
        className="flex h-1.5 overflow-hidden rounded-full bg-bg-base"
      >
        {shares.map((share) => (
          <div
            key={share.slug}
            style={{
              width: `${share.share * 100}%`,
              backgroundColor: APP_STYLES[share.slug].glow
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[9px] sm:gap-x-3 sm:text-[10px]">
        {shares.map((share) => (
          <span key={share.slug} className="flex items-center gap-1">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{ backgroundColor: APP_STYLES[share.slug].glow }}
            />
            {APP_STYLES[share.slug].short} {sharePercent(share.share)}
          </span>
        ))}
      </div>
    </div>
  )
}

interface HeroRowProps {
  hero: HeroView
  shares: PlaytimeShareView[]
}

export function HeroRow({ hero, shares }: HeroRowProps) {
  const partial = hero.gamesWithPlaytime < hero.gamesLive

  return (
    <section
      aria-label="Ecosystem totals"
      className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4"
    >
      <Tile
        icon={<Users className="size-3.5" />}
        label="Unique players"
        short="Players"
        footer={
          hero.newPlayers7d !== null && (
            <>
              +<BigValue value={hero.newPlayers7d} /> this week
            </>
          )
        }
      >
        <BigValue value={hero.uniquePlayers} />
      </Tile>
      <Tile
        icon={<Clock className="size-3.5" />}
        label="Hours played"
        short="Hours"
        footer={
          <div className="flex flex-col gap-1.5">
            {partial && (
              <span>
                Across {hero.gamesWithPlaytime} of {hero.gamesLive} games
              </span>
            )}
            <SplitBar shares={shares} />
          </div>
        }
      >
        {hero.collectiveHours === null ? (
          <span className="text-text-muted">n/a</span>
        ) : (
          <BigValue value={hero.collectiveHours} kind="seconds" />
        )}
      </Tile>
      <Tile
        icon={<Gamepad2 className="size-3.5" />}
        label="Games live"
        short="Games"
      >
        <span className="font-mono tabular-nums">{hero.gamesLive}</span>
      </Tile>
      <Tile
        icon={<CalendarDays className="size-3.5" />}
        label="Days since launch"
        short="Days live"
        footer={`Since ${formatUtcMonthYear(FIRST_LAUNCH_DATE)}`}
      >
        <span className="font-mono tabular-nums">
          {hero.daysSinceFirstLaunch}
        </span>
      </Tile>
    </section>
  )
}
