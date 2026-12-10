import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { APPS } from '@/constants/apps'
import { APP_STYLES } from '@/constants/appStyles'
import { BarChart } from '@/components/charts/BarChart'
import { BigValue } from '@/components/ui/BigValue'
import { StatusDot, statusLabel } from '@/components/ui/StatusDot'
import { formatUtcClock } from '@/lib/format'
import type { AppCardView } from '@/types/stats'
import { isSmallPlayerCount } from '@/constants/metrics'

function Stat({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col justify-end">
      <dt title={label} className="label-mono line-clamp-2 leading-tight">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-base font-semibold text-text-primary">
        {children}
      </dd>
    </div>
  )
}

export function AppCard({ card }: { card: AppCardView }) {
  const app = APPS[card.slug]
  const look = APP_STYLES[card.slug]
  const unit = card.activityTitle.startsWith('Hours') ? 'hours' : 'new players'
  const glowStyle = { '--glow': look.glow } as CSSProperties

  return (
    <article
      className="panel app-card flex min-w-0 flex-col gap-3 p-3 sm:p-4"
      style={glowStyle}
    >
      <header className="flex items-center gap-3">
        <Image
          src={look.icon}
          alt=""
          width={36}
          height={36}
          className="size-8 shrink-0 rounded-lg sm:size-9"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-extrabold tracking-[0.12em] uppercase">
            <Link
              href={`/apps/${card.slug}`}
              className="after:absolute after:inset-0"
            >
              <span className={look.titleClass}>{app.name}</span>
            </Link>
          </h3>
          <p className="truncate text-xs text-text-muted">{app.tagline}</p>
        </div>
        <span className="label-mono flex shrink-0 items-center gap-1.5">
          <StatusDot status={card.status} />
          <span className="hidden sm:inline">{statusLabel(card.status)}</span>
        </span>
      </header>

      {!card.hasData ? (
        <p className="text-xs text-text-muted">No data collected yet.</p>
      ) : (
        <>
          {card.stale && card.asOf && (
            <p className="text-xs text-status-warning">
              Showing data from {formatUtcClock(new Date(card.asOf))} UTC
            </p>
          )}
          <dl className="grid grid-cols-3 gap-x-3 gap-y-2">
            {card.playersTotal !== null && (
              <Stat label="Players">
                <BigValue value={card.playersTotal} />
              </Stat>
            )}
            {card.active24h !== null && (
              <Stat label="Active 24h">
                <BigValue value={card.active24h} />
              </Stat>
            )}
            {card.heroMetrics.map((metric) => (
              <Stat key={metric.key} label={metric.label}>
                {isSmallPlayerCount(card.slug, metric.key, metric.value) ? (
                  <span className="font-mono">{'<3'}</span>
                ) : (
                  <BigValue value={metric.value} kind={metric.kind} />
                )}
              </Stat>
            ))}
          </dl>
          <div>
            <div className="label-mono mb-1">{card.activityTitle}</div>
            <div
              style={{
                color: look.glow,
                filter: `drop-shadow(0 0 4px ${look.glow}66)`
              }}
            >
              <BarChart
                points={card.activity}
                label={card.activityTitle}
                accentClass=""
                unit={unit}
                size="xs"
              />
            </div>
          </div>
        </>
      )}

      <footer className="mt-auto flex items-center justify-between gap-2">
        <span className="btn-neon" style={glowStyle}>
          View stats
        </span>
        <a
          href={app.publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-neon relative z-10"
          style={glowStyle}
        >
          {app.playLabel}
        </a>
      </footer>
    </article>
  )
}
