import type { AppSlug } from '@/constants/apps'

export type MilestoneScope = 'ecosystem' | AppSlug

export interface MilestoneDef {
  scope: MilestoneScope
  metricKey: string
  template: string
}

export const MILESTONE_DEFS: readonly MilestoneDef[] = [
  {
    scope: 'ecosystem',
    metricKey: 'unique_players',
    template: 'The Arkalon universe passed {n} players'
  },
  {
    scope: 'ecosystem',
    metricKey: 'collective_playtime_hours',
    template: 'The community passed {n} hours played'
  },
  {
    scope: 'rps',
    metricKey: 'matches_total',
    template: 'RPS League passed {n} matches'
  },
  {
    scope: 'rps',
    metricKey: 'predictions_total',
    template: 'RPS League passed {n} predictions'
  },
  {
    scope: 'daily',
    metricKey: 'attempts_total',
    template: 'Arkalon Daily passed {n} puzzles played'
  },
  {
    scope: 'labs',
    metricKey: 'prestiges_total',
    template: 'Arkalon Labs passed {n} prestiges'
  },
  {
    scope: 'labs',
    metricKey: 'buildings_total',
    template: 'Arkalon Labs passed {n} buildings built'
  },
  {
    scope: 'network',
    metricKey: 'friendships_total',
    template: 'Players formed {n} friendships'
  }
]

// 100, 250, 500, then 1, 2.5 and 5 times each power of ten up to 10^12
function buildLadder(): readonly bigint[] {
  const rungs: bigint[] = [100n, 250n, 500n]
  for (let exp = 3n; exp <= 12n; exp++) {
    const base = 10n ** exp
    rungs.push(base, (base * 5n) / 2n, base * 5n)
  }
  return rungs.filter((rung) => rung <= 10n ** 12n)
}

export const MILESTONE_LADDER: readonly bigint[] = buildLadder()
