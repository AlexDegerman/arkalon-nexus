import { ChevronLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { APPS } from '@/constants/apps'
import { APP_STYLES } from '@/constants/appStyles'
import { StatusDot, statusLabel } from '@/components/ui/StatusDot'
import { formatUtcClock } from '@/lib/format'
import type { DetailView } from '@/types/stats'

export function DetailHeader({ view }: { view: DetailView }) {
  const app = APPS[view.slug]
  const look = APP_STYLES[view.slug]

  return (
    <section className="panel app-card flex flex-wrap items-center gap-3 p-3 sm:gap-4 sm:p-4">
      <Link
        href="/"
        aria-label="Back to overview"
        title="Back to overview"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border-default text-text-muted transition-colors hover:border-(--glow) hover:text-(--glow) sm:size-10"
      >
        <ChevronLeft className="size-5" />
      </Link>
      <Image
        src={look.icon}
        alt=""
        width={48}
        height={48}
        className="size-10 shrink-0 rounded-xl sm:size-12"
      />
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-base font-extrabold tracking-[0.14em] uppercase sm:text-xl">
          <span className={look.titleClass}>{app.name}</span>
        </h1>
        <p className="truncate text-xs text-text-muted">{app.tagline}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="pill">
          <StatusDot status={view.status} />
          {statusLabel(view.status)}
        </span>
        {view.stale && view.asOf && (
          <span className="pill text-status-warning">
            Data from {formatUtcClock(new Date(view.asOf))} UTC
          </span>
        )}
        <a
          href={app.publicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-neon"
        >
          {app.playLabel}
        </a>
      </div>
    </section>
  )
}
