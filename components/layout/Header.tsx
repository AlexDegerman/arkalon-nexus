import Image from 'next/image'
import Link from 'next/link'
import type { AppSlug } from '@/constants/apps'
import { StatusChips } from '@/components/layout/StatusChips'
import { formatUtcClock } from '@/lib/format'
import type { AppChipView } from '@/types/stats'
import { MusicControl } from './MusicControl'

interface HeaderProps {
  updatedAt: string | null
  chips?: AppChipView[]
  active?: AppSlug
}

export function Header({ updatedAt, chips, active }: HeaderProps) {
  return (
    <>
      <div aria-hidden="true" className="nexus-bg" />
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-2 gap-y-3 px-3 pt-4 pb-3 sm:px-4 sm:pt-6 sm:pb-5">
        <Link href="/" className="order-1 flex items-center gap-3">
          <Image
            src="/brand/arkalon-nexus-emblem.svg"
            alt=""
            width={40}
            height={40}
            className="size-9 shrink-0 sm:size-10"
            preload
          />
          <span className="flex flex-col gap-0.5">
            <span className="title-nexus text-lg font-extrabold tracking-[0.16em] uppercase sm:text-2xl sm:tracking-[0.18em]">
              Arkalon Nexus
            </span>
            <span className="label-mono hidden sm:inline">
              The Arkalon ecosystem in numbers
            </span>
            {updatedAt && (
              <span className="label-mono sm:hidden">
                Updated {formatUtcClock(new Date(updatedAt))} UTC
              </span>
            )}
          </span>
        </Link>
        <div className="order-3 flex w-full flex-wrap items-center gap-1.5 sm:order-2 sm:ml-auto sm:w-auto sm:gap-2">
          {chips && <StatusChips chips={chips} active={active} />}
          {updatedAt && (
            <span className="hidden sm:inline-flex">
              <span className="pill text-text-muted">
                Updated {formatUtcClock(new Date(updatedAt))} UTC
              </span>
            </span>
          )}
        </div>
        {/* Rendered once and moved with order so mobile and desktop share one control */}
        <div className="order-2 ml-auto sm:order-3 sm:ml-0">
          <MusicControl />
        </div>
      </header>
    </>
  )
}
