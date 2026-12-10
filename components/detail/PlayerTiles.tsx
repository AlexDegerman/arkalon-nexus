import type { ReactNode } from 'react'
import { BigValue } from '@/components/ui/BigValue'
import { formatUtcMonthYear } from '@/lib/format'
import type { PlayerFieldView, PlaytimeTileView } from '@/types/stats'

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
      <div className="mt-1 text-2xl font-semibold">{children}</div>
      {note && <div className="mt-1 text-xs text-text-secondary">{note}</div>}
    </div>
  )
}

interface PlayerTilesProps {
  players: PlayerFieldView[]
  playtime: PlaytimeTileView | null
}

export function PlayerTiles({ players, playtime }: PlayerTilesProps) {
  return (
    <section
      aria-label="Players"
      className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4"
    >
      {players.map((field) => (
        <Tile key={field.key} label={field.label}>
          <BigValue value={field.value} />
        </Tile>
      ))}
      {playtime && (
        <Tile
          label="Hours played"
          note={
            <>
              Since {formatUtcMonthYear(playtime.trackedSince)}
              {playtime.averageHours !== null &&
                `, ${playtime.averageHours} h per player`}
            </>
          }
        >
          <BigValue value={playtime.hours} kind="seconds" />
        </Tile>
      )}
    </section>
  )
}
