import Link from 'next/link'
import { NotationToggle } from '@/components/ui/NotationToggle'
import { formatUtcClock } from '@/lib/format'
import Image from 'next/image'

function Emblem() {
  return (
    <Image
      src="/brand/nexus-emblem.svg"
      alt=""
      width={32}
      height={32}
      className="size-8 shrink-0"
      priority
    />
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
