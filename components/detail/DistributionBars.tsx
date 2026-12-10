import { BigValue } from '@/components/ui/BigValue'
import type { DistributionBucketView, DistributionView } from '@/types/stats'

const SMALL_BAR_PERCENT = 3

// Buckets add up to a visible total, so a single hidden bucket could be
// worked out by subtraction. The next smallest bucket is hidden with it.
function hiddenKeys(buckets: DistributionBucketView[]): Set<string> {
  const hidden = new Set(
    buckets.filter((bucket) => bucket.small).map((bucket) => bucket.key)
  )
  if (hidden.size !== 1) return hidden

  const partner = buckets
    .filter((bucket) => !bucket.small && bucket.count > 0)
    .sort((a, b) => a.count - b.count)[0]
  if (partner) hidden.add(partner.key)
  return hidden
}

export function DistributionBars({
  distributions
}: {
  distributions: DistributionView[]
}) {
  return (
    <>
      {distributions.map((distribution) => {
        const hidden = hiddenKeys(distribution.buckets)
        return (
          <section
            key={distribution.key}
            className="panel mb-4 break-inside-avoid p-4"
          >
            <h2 className="label-mono mb-3 text-(--glow)">
              {distribution.label}
            </h2>
            <ul className="flex flex-col gap-2">
              {distribution.buckets.map((bucket) => {
                const isHidden = hidden.has(bucket.key)
                const percent = isHidden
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
                      {isHidden ? (
                        <span
                          className="font-mono text-text-muted"
                          title="Hidden to protect small groups"
                        >
                          hidden
                        </span>
                      ) : (
                        <BigValue value={String(bucket.count)} />
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </>
  )
}
