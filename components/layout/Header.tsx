import Image from 'next/image'
import Link from 'next/link'
import type { AppSlug } from '@/constants/apps'
import { StatusChips } from '@/components/layout/StatusChips'
import { formatUtcClock } from '@/lib/format'
import type { AppChipView } from '@/types/stats'

interface HeaderProps {
  updatedAt: string | null
  chips?: AppChipView[]
  active?: AppSlug
}

export function Header({ updatedAt, chips, active }: HeaderProps) {
  return (
    <>
      <div aria-hidden="true" className="nexus-bg" />
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pt-6 pb-5">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/brand/arkalon-nexus-emblem.svg"
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0"
            preload
          />
          <span className="flex flex-col gap-0.5">
            <span className="title-nexus text-xl font-extrabold tracking-[0.18em] uppercase sm:text-2xl">
              Arkalon Nexus
            </span>
            <span className="label-mono">The Arkalon ecosystem in numbers</span>
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {chips && <StatusChips chips={chips} active={active} />}
          {updatedAt && (
            <span className="pill text-text-muted">
              Updated {formatUtcClock(new Date(updatedAt))} UTC
            </span>
          )}
        </div>
      </header>
    </>
  )
}
