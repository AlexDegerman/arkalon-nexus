import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { DistributionBars } from '@/components/detail/DistributionBars'
import { hiddenBucketKeys } from '@/lib/privacy'
import type { DistributionBucketView } from '@/types/stats'

function bucket(
  key: string,
  count: number,
  small = count >= 1 && count <= 2
): DistributionBucketView {
  return { key, label: key, count, small }
}

describe('privacy', () => {
  it('hides nothing when no bucket is small', () => {
    const hidden = hiddenBucketKeys([
      bucket('a', 0),
      bucket('b', 5),
      bucket('c', 12)
    ])
    expect(hidden.size).toBe(0)
  })

  it('a single small bucket also hides the smallest non-small bucket with players', () => {
    const hidden = hiddenBucketKeys([
      bucket('a', 2),
      bucket('b', 15),
      bucket('c', 7)
    ])
    expect(hidden).toEqual(new Set(['a', 'c']))
  })

  it('two or more small buckets hide only themselves', () => {
    const hidden = hiddenBucketKeys([
      bucket('a', 1),
      bucket('b', 2),
      bucket('c', 10)
    ])
    expect(hidden).toEqual(new Set(['a', 'b']))
  })

  it('a bucket with zero players is never chosen as the partner', () => {
    const hidden = hiddenBucketKeys([
      bucket('a', 1),
      bucket('b', 0),
      bucket('c', 9)
    ])
    expect(hidden).toEqual(new Set(['a', 'c']))
  })

  it('a single small bucket with no possible partner stays hidden alone', () => {
    const hidden = hiddenBucketKeys([bucket('a', 1), bucket('b', 0)])
    expect(hidden).toEqual(new Set(['a']))
  })

  it('rendering DistributionBars shows hidden for both hidden buckets and omits their counts', () => {
    const html = renderToStaticMarkup(
      <DistributionBars
        distributions={[
          {
            key: 'test',
            label: 'Test',
            max: 500,
            buckets: [bucket('a', 2), bucket('b', 47), bucket('c', 500)]
          }
        ]}
      />
    )

    expect(html.match(/>hidden</g)).toHaveLength(2)
    expect(html).not.toContain('47')
    expect(html).not.toContain('>2<')
  })
})
