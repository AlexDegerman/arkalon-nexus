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
  note?: string
  children: ReactNode
}) {
  return (
    <div className="panel flex min-w-0 flex-col gap-1 p-3">
      <div title={label} className="label-mono truncate">
        {label}
      </div>
      <div className="num-glow truncate text-xl font-bold text-text-primary">
        {children}
      </div>
      {note && (
        <div className="truncate text-[10px] text-text-muted">{note}</div>
      )}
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
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
    >
      {players.map((field) => (
        <Tile key={field.key} label={field.label}>
          <BigValue value={field.value} />
        </Tile>
      ))}
      {playtime && (
        <Tile
          label="Hours played"
          note={`Since ${formatUtcMonthYear(playtime.trackedSince)}${
            playtime.averageHours !== null
              ? `, ${playtime.averageHours} h each`
              : ''
          }`}
        >
          <BigValue value={playtime.hours} kind="seconds" />
        </Tile>
      )}
    </section>
  )
}
