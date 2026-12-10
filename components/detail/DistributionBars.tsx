import { BigValue } from '@/components/ui/BigValue'
import type { DistributionView } from '@/types/stats'

const SMALL_BAR_PERCENT = 3

export function DistributionBars({
  distributions
}: {
  distributions: DistributionView[]
}) {
  return (
    <>
      {distributions.map((distribution) => (
        <section
          key={distribution.key}
          className="panel mb-4 break-inside-avoid p-4"
        >
          <h2 className="label-mono mb-3 text-(--glow)">
            {distribution.label}
          </h2>
          <ul className="flex flex-col gap-2">
            {distribution.buckets.map((bucket) => {
              const percent = bucket.small
                ? SMALL_BAR_PERCENT
                : (bucket.count / distribution.max) * 100
              return (
                <li
                  key={bucket.key}
                  className="grid grid-cols-[5.5rem_1fr_3.5rem] items-center gap-3 text-xs"
                >
                  <span className="truncate text-text-muted">
                    {bucket.label}
                  </span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-bg-base">
                    <span
                      className="block h-full rounded-full bg-(--glow) shadow-[0_0_6px_var(--glow)]"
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
