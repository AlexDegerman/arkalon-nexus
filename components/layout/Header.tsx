import Link from 'next/link'
import { APP_SLUGS, APPS } from '@/constants/apps'
import { NotationToggle } from '@/components/ui/NotationToggle'
import { formatUtcClock } from '@/lib/format'

const NODES = [
  { x: 16, y: 5 },
  { x: 27, y: 16 },
  { x: 16, y: 27 },
  { x: 5, y: 16 }
]

function Emblem() {
  return (
    <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
      {NODES.map((node, index) => (
        <line
          key={`line-${index}`}
          x1="16"
          y1="16"
          x2={node.x}
          y2={node.y}
          className="stroke-border-default"
          strokeWidth="1"
        />
      ))}
      <circle cx="16" cy="16" r="4" className="fill-accent-nexus" />
      {NODES.map((node, index) => (
        <circle
          key={`node-${index}`}
          cx={node.x}
          cy={node.y}
          r="2.5"
          className={APPS[APP_SLUGS[index % APP_SLUGS.length]].accent.fill}
        />
      ))}
    </svg>
  )
}

export function Header({ updatedAt }: { updatedAt: string | null }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6">
      <Link href="/" className="flex items-center gap-3">
        <Emblem />
        <span className="flex flex-col">
          <span className="title-nexus text-xl font-bold">Arkalon Nexus</span>
          <span className="text-xs text-text-secondary">
            The Arkalon ecosystem in numbers
          </span>
        </span>
      </Link>
      <div className="flex items-center gap-4">
        {updatedAt && (
          <span className="font-mono text-xs text-text-secondary">
            Updated {formatUtcClock(new Date(updatedAt))} UTC
          </span>
        )}
        <NotationToggle />
      </div>
    </header>
  )
}
