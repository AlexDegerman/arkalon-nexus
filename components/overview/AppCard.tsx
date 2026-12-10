import Link from 'next/link'
import { APPS } from '@/constants/apps'
import { BarChart } from '@/components/charts/BarChart'
import { BigValue } from '@/components/ui/BigValue'
import { StatusDot } from '@/components/ui/StatusDot'
import { formatUtcClock } from '@/lib/format'
import type { AppCardView } from '@/types/stats'

export function AppCard({ card }: { card: AppCardView }) {
  const app = APPS[card.slug]
  const unit = card.activityTitle.startsWith('Hours') ? 'hours' : 'new players'

  return (
    <article className="relative flex flex-col gap-4 rounded-lg border border-border-default bg-bg-elevated p-4 transition-colors hover:border-border-accent">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className={`text-base font-semibold ${app.accent.text}`}>
            <Link
              href={`/apps/${card.slug}`}
              className="after:absolute after:inset-0"
            >
              {app.name}
            </Link>
          </h3>
          <p className="text-xs text-text-secondary">{app.tagline}</p>
        </div>
        <StatusDot status={card.status} />
      </header>

      {!card.hasData ? (
        <p className="text-xs text-text-secondary">No data collected yet.</p>
      ) : (
        <>
          {card.stale && card.asOf && (
            <p className="text-xs text-status-warning">
              Showing data from {formatUtcClock(new Date(card.asOf))} UTC
            </p>
          )}
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            {card.playersTotal !== null && (
              <div>
                <dt className="text-xs text-text-secondary">Players</dt>
                <dd className="text-lg font-semibold">
                  <BigValue value={card.playersTotal} />
                </dd>
              </div>
            )}
            {card.active24h !== null && (
              <div>
                <dt className="text-xs text-text-secondary">Active 24h</dt>
                <dd className="text-lg font-semibold">
                  <BigValue value={card.active24h} />
                </dd>
              </div>
            )}
            {card.heroMetrics.map((metric) => (
              <div key={metric.key}>
                <dt className="text-xs text-text-secondary">{metric.label}</dt>
                <dd className="text-lg font-semibold">
                  <BigValue value={metric.value} kind={metric.kind} />
                </dd>
              </div>
            ))}
          </dl>
          <div>
            <div className="mb-1 text-xs text-text-secondary">
              {card.activityTitle}
            </div>
            <BarChart
              points={card.activity}
              label={card.activityTitle}
              accentClass={app.accent.text}
              unit={unit}
            />
          </div>
        </>
      )}
      <footer className="mt-auto flex items-center justify-between text-xs">
        <span className="text-accent-nexus">View stats</span>
        <a
          href={app.publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`relative z-10 hover:underline ${app.accent.text}`}
        >
          {app.playLabel}
        </a>
      </footer>
    </article>
  )
}
