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
    <section className="panel app-card flex flex-wrap items-center gap-4 p-4">
      <Image
        src={look.icon}
        alt=""
        width={48}
        height={48}
        className="size-12 shrink-0 rounded-xl"
      />
      <div className="min-w-0 flex-1">
        <Link
          href="/"
          className="label-mono inline-flex items-center gap-1 transition-colors hover:text-text-primary"
        >
          <ChevronLeft className="size-3" />
          All apps
        </Link>
        <h1 className="truncate text-xl font-extrabold tracking-[0.14em] uppercase">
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
