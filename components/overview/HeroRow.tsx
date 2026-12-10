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
  footer,
  children
}: {
  icon: ReactNode
  label: string
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="panel flex flex-col gap-2 p-4">
      <div className="label-mono flex items-center gap-2">
        <span className="text-accent-nexus">{icon}</span>
        {label}
      </div>
      <div className="num-glow text-2xl font-bold text-text-primary sm:text-3xl">
        {children}
      </div>
      {footer && <div className="text-xs text-text-muted">{footer}</div>}
    </div>
  )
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
      <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px]">
        {shares.map((share) => (
          <span key={share.slug} className="flex items-center gap-1">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{ backgroundColor: APP_STYLES[share.slug].glow }}
            />
            {APP_STYLES[share.slug].short} {(share.share * 100).toFixed(0)}%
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
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <Tile
        icon={<Users className="size-3.5" />}
        label="Unique players"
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
      <Tile icon={<Gamepad2 className="size-3.5" />} label="Games live">
        <span className="font-mono tabular-nums">{hero.gamesLive}</span>
      </Tile>
      <Tile
        icon={<CalendarDays className="size-3.5" />}
        label="Days since launch"
        footer={`Since ${formatUtcMonthYear(FIRST_LAUNCH_DATE)}`}
      >
        <span className="font-mono tabular-nums">
          {hero.daysSinceFirstLaunch}
        </span>
      </Tile>
    </section>
  )
}
