import type { DistributionBucketView } from '@/types/stats'

// Buckets add up to a visible total, so a single hidden bucket could be
// worked out by subtraction. The next smallest bucket is hidden with it.
export function hiddenBucketKeys(
  buckets: DistributionBucketView[]
): Set<string> {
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
