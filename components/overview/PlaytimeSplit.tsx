import { APPS } from '@/constants/apps'
import { BigValue } from '@/components/ui/BigValue'
import type { PlaytimeShareView } from '@/types/stats'

export function PlaytimeSplit({ shares }: { shares: PlaytimeShareView[] }) {
  if (shares.length === 0) return null

  return (
    <section
      aria-label="Playtime split"
      className="rounded-lg border border-border-default bg-bg-elevated p-4"
    >
      <div
        className="flex h-3 overflow-hidden rounded-full bg-bg-base"
        role="img"
        aria-label={shares
          .map(
            (share) =>
              `${APPS[share.slug].name} ${(share.share * 100).toFixed(1)} percent`
          )
          .join(', ')}
      >
        {shares.map((share) => (
          <div
            key={share.slug}
            className={APPS[share.slug].accent.bg}
            style={{ width: `${share.share * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs">
        {shares.map((share) => (
          <li key={share.slug} className="flex items-center gap-2">
            <span
              className={`size-2 rounded-full ${APPS[share.slug].accent.bg}`}
              aria-hidden="true"
            />
            <span className="text-text-primary">{APPS[share.slug].name}</span>
            <BigValue value={share.hours} kind="seconds" />
            <span className="font-mono text-text-secondary">
              {(share.share * 100).toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
