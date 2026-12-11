import { describe, expect, it } from 'vitest'
import { APP_SLUGS, APPS } from '@/constants/apps'
import {
  APP_METRICS,
  PULSE_LINES,
  getMetricGroups,
  isSmallPlayerCount
} from '@/constants/metrics'
import { MILESTONE_DEFS } from '@/constants/milestones'

describe('metrics', () => {
  it('every heroMetrics key in APPS is defined in APP_METRICS for that app', () => {
    for (const slug of APP_SLUGS) {
      for (const key of APPS[slug].heroMetrics) {
        expect(APP_METRICS[slug].metrics[key]).toBeDefined()
      }
    }
  })

  it('every pulse line metric key is defined for its app', () => {
    for (const line of PULSE_LINES) {
      if (line.source.kind === 'metric') {
        expect(APP_METRICS[line.app].metrics[line.source.key]).toBeDefined()
      }
    }
  })

  it('every app-scoped milestone metric key is defined for its scope', () => {
    for (const def of MILESTONE_DEFS) {
      if (def.scope !== 'ecosystem') {
        expect(APP_METRICS[def.scope].metrics[def.metricKey]).toBeDefined()
      }
    }
  })

  it('getMetricGroups lists every metric exactly once', () => {
    for (const slug of APP_SLUGS) {
      const defined = Object.keys(APP_METRICS[slug].metrics)
      const grouped = getMetricGroups(slug).flatMap((group) => group.keys)
      expect(grouped).toHaveLength(defined.length)
      expect(new Set(grouped)).toEqual(new Set(defined))
    }
  })

  it('isSmallPlayerCount is true only for playerCount metrics with value 1 or 2', () => {
    expect(isSmallPlayerCount('labs', 'capped_players', '1')).toBe(true)
    expect(isSmallPlayerCount('labs', 'capped_players', '2')).toBe(true)
    expect(isSmallPlayerCount('labs', 'capped_players', '0')).toBe(false)
    expect(isSmallPlayerCount('labs', 'capped_players', '3')).toBe(false)
    expect(isSmallPlayerCount('labs', 'prestiges_total', '1')).toBe(false)
  })

  it('distribution buckets are unique and bucketLabels keys are a subset of the buckets', () => {
    for (const slug of APP_SLUGS) {
      for (const dist of Object.values(APP_METRICS[slug].distributions)) {
        expect(new Set(dist.buckets).size).toBe(dist.buckets.length)
        if (dist.bucketLabels) {
          const allowed = new Set(dist.buckets)
          for (const key of Object.keys(dist.bucketLabels)) {
            expect(allowed.has(key)).toBe(true)
          }
        }
      }
    }
  })

  it('every metric, distribution and player definition is a non-empty string', () => {
    for (const slug of APP_SLUGS) {
      const config = APP_METRICS[slug]
      for (const def of Object.values(config.players)) {
        expect(def.trim().length).toBeGreaterThan(0)
      }
      for (const metric of Object.values(config.metrics)) {
        expect(metric.definition.trim().length).toBeGreaterThan(0)
      }
      for (const dist of Object.values(config.distributions)) {
        expect(dist.definition.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('omega_convergence_players is not defined', () => {
    expect(APP_METRICS.labs.metrics.omega_convergence_players).toBeUndefined()
  })
})
