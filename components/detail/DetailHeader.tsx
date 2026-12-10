import Link from 'next/link'
import { APPS } from '@/constants/apps'
import { StatusDot, statusLabel } from '@/components/ui/StatusDot'
import { formatUtcClock } from '@/lib/format'
import type { DetailView } from '@/types/stats'

export function DetailHeader({ view }: { view: DetailView }) {
  const app = APPS[view.slug]

  return (
    <section className="flex flex-col gap-3">
      <Link
        href="/"
        className="text-xs text-text-secondary transition-colors hover:text-text-primary"
      >
        All apps
      </Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={`text-2xl font-bold ${app.accent.text}`}>
            {app.name}
          </h1>
          <p className="text-sm text-text-secondary">{app.tagline}</p>
        </div>
        <a
          href={app.publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`rounded-md border border-border-default bg-bg-elevated px-3 py-1.5 text-xs transition-colors hover:border-border-accent ${app.accent.text}`}
        >
          {app.playLabel}
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
        <StatusDot status={view.status} />
        <span>{statusLabel(view.status)}</span>
        {view.stale && view.asOf && (
          <span className="text-status-warning">
            Showing data from {formatUtcClock(new Date(view.asOf))} UTC
          </span>
        )}
      </div>
    </section>
  )
}
