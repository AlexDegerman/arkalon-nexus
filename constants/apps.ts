export type AppKind = 'portal' | 'game'

export interface AppAccent {
  text: string
  fill: string
  bg: string
}

export interface AppEntry {
  name: string
  kind: AppKind
  tagline: string
  publicUrl: string
  internalUrl: string
  playLabel: 'Play' | 'Visit'
  accent: AppAccent
  heroMetrics: readonly string[]
}

export const FIRST_LAUNCH_DATE = '2026-04-03'

export const APPS = {
  network: {
    name: 'Arkalon Network',
    kind: 'portal',
    tagline: 'Identity hub and ecosystem portal',
    publicUrl: 'https://network.rpsleague.fi',
    internalUrl: 'http://arkalon-network:3000',
    playLabel: 'Visit',
    accent: {
      text: 'text-accent-network',
      fill: 'fill-accent-network',
      bg: 'bg-accent-network'
    },
    heroMetrics: ['friendships_total', 'ai_queries_total']
  },
  rps: {
    name: 'RPS League',
    kind: 'game',
    tagline: 'Live-service prediction arena',
    publicUrl: 'https://rpsleague.fi',
    internalUrl: 'http://rps-league-backend:5000',
    playLabel: 'Play',
    accent: {
      text: 'text-accent-rps',
      fill: 'fill-accent-rps',
      bg: 'bg-accent-rps'
    },
    heroMetrics: ['matches_total', 'predictions_total', 'points_in_circulation']
  },
  daily: {
    name: 'Arkalon Daily',
    kind: 'game',
    tagline: 'Five daily cognitive challenges',
    publicUrl: 'https://daily.rpsleague.fi',
    internalUrl: 'http://arkalon-daily:3000',
    playLabel: 'Play',
    accent: {
      text: 'text-accent-daily',
      fill: 'fill-accent-daily',
      bg: 'bg-accent-daily'
    },
    heroMetrics: ['attempts_total', 'attempts_today', 'active_streaks']
  },
  labs: {
    name: 'Arkalon Labs',
    kind: 'game',
    tagline: 'Idle research facility',
    publicUrl: 'https://labs.rpsleague.fi',
    internalUrl: 'http://arkalon-labs:3000',
    playLabel: 'Play',
    accent: {
      text: 'text-accent-labs',
      fill: 'fill-accent-labs',
      bg: 'bg-accent-labs'
    },
    heroMetrics: [
      'rp_all_time_sum',
      'prestiges_total',
      'omega_convergence_players'
    ]
  }
} as const satisfies Record<string, AppEntry>

export type AppSlug = keyof typeof APPS

export const APP_SLUGS = Object.keys(APPS) as [AppSlug, ...AppSlug[]]

export function toAppSlug(value: string): AppSlug | null {
  return APP_SLUGS.find((slug) => slug === value) ?? null
}