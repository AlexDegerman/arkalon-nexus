import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { COUNT_TIERS, TIER_THRESHOLDS } from '@/constants/tiers'

describe('tiers', () => {
  it('TIER_THRESHOLDS is strictly descending by min', () => {
    for (let i = 1; i < TIER_THRESHOLDS.length; i++) {
      expect(TIER_THRESHOLDS[i].min).toBeLessThan(TIER_THRESHOLDS[i - 1].min)
    }
  })

  it('COUNT_TIERS is strictly descending by min', () => {
    for (let i = 1; i < COUNT_TIERS.length; i++) {
      expect(COUNT_TIERS[i].min).toBeLessThan(COUNT_TIERS[i - 1].min)
    }
  })

  it('COUNT_TIERS runs from 10 at the bottom to 100 million at the top', () => {
    expect(COUNT_TIERS[0].min).toBe(100_000_000n)
    expect(COUNT_TIERS[COUNT_TIERS.length - 1].min).toBe(10n)
  })

  it('class names in TIER_THRESHOLDS are unique', () => {
    const classes = TIER_THRESHOLDS.map((tier) => tier.cls)
    expect(new Set(classes).size).toBe(classes.length)
  })

  it('every COUNT_TIERS class also appears in TIER_THRESHOLDS', () => {
    const known = new Set(TIER_THRESHOLDS.map((tier) => tier.cls))
    for (const tier of COUNT_TIERS) {
      expect(known.has(tier.cls)).toBe(true)
    }
  })

  it('every class in both ladders is defined in app/globals.css', () => {
    const css = fs.readFileSync(
      path.join(process.cwd(), 'app', 'globals.css'),
      'utf8'
    )
    const classes = new Set([
      ...TIER_THRESHOLDS.map((tier) => tier.cls),
      ...COUNT_TIERS.map((tier) => tier.cls)
    ])

    for (const cls of classes) {
      const pattern = new RegExp(`\\.${cls}(?![a-zA-Z0-9_-])`)
      expect(css).toMatch(pattern)
    }
  })
})
