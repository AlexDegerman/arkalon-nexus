import { APPS, type AppSlug } from '@/constants/apps'
import { BigValue } from '@/components/ui/BigValue'
import { SectionTitle } from '@/components/ui/SectionTitle'
import type { DistributionView } from '@/types/stats'

const SMALL_BAR_PERCENT = 3

interface DistributionBarsProps {
  slug: AppSlug
  distributions: DistributionView[]
}

export function DistributionBars({
  slug,
  distributions
}: DistributionBarsProps) {
  if (distributions.length === 0) return null
  const fill = APPS[slug].accent.bg

  return (
    <>
      {distributions.map((distribution) => (
        <section key={distribution.key}>
          <SectionTitle>{distribution.label}</SectionTitle>
          <ul className="flex flex-col gap-2 rounded-lg border border-border-default bg-bg-elevated p-4">
            {distribution.buckets.map((bucket) => {
              const percent = bucket.small
                ? SMALL_BAR_PERCENT
                : (bucket.count / distribution.max) * 100
              return (
                <li
                  key={bucket.key}
                  className="grid grid-cols-[6rem_1fr_4rem] items-center gap-3 text-xs"
                >
                  <span className="truncate text-text-secondary">
                    {bucket.label}
                  </span>
                  <span className="h-2 overflow-hidden rounded-full bg-bg-base">
                    <span
                      className={`block h-full rounded-full ${fill}`}
                      style={{ width: `${percent}%` }}
                    />
                  </span>
                  <span className="text-right">
                    {bucket.small ? (
                      <span className="font-mono">{'<3'}</span>
                    ) : (
                      <BigValue value={String(bucket.count)} />
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}
