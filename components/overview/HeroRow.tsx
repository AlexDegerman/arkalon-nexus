import type { ReactNode } from 'react'
import { BigValue } from '@/components/ui/BigValue'
import type { HeroView } from '@/types/stats'

function Tile({
  label,
  note,
  children
}: {
  label: string
  note?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="rounded-lg border border-border-default bg-bg-elevated p-4">
      <div className="text-xs text-text-secondary">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-text-primary">
        {children}
      </div>
      {note && <div className="mt-1 text-xs text-text-secondary">{note}</div>}
    </div>
  )
}

export function HeroRow({ hero }: { hero: HeroView }) {
  const partialPlaytime = hero.gamesWithPlaytime < hero.gamesLive

  return (
    <section
      aria-label="Ecosystem totals"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <Tile
        label="Unique players"
        note={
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
        label="Hours played"
        note={
          partialPlaytime &&
          `Across ${hero.gamesWithPlaytime} of ${hero.gamesLive} games`
        }
      >
        {hero.collectiveHours === null ? (
          <span className="text-text-secondary">n/a</span>
        ) : (
          <BigValue value={hero.collectiveHours} kind="seconds" />
        )}
      </Tile>
      <Tile label="Games live">
        <span className="font-mono tabular-nums">{hero.gamesLive}</span>
      </Tile>
      <Tile label="Days since first launch">
        <span className="font-mono tabular-nums">
          {hero.daysSinceFirstLaunch}
        </span>
      </Tile>
    </section>
  )
}
