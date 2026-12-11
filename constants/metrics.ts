import type { AppSlug } from '@/constants/apps'

export type MetricKind = 'count' | 'bigint' | 'decimal' | 'seconds'

export type MetricGroupKey =
  | 'play'
  | 'economy'
  | 'facility'
  | 'progress'
  | 'events'
  | 'scores'
  | 'community'

export interface MetricDef {
  label: string
  group: MetricGroupKey
  kind: MetricKind
  definition: string
  // Counts of players, shown as <3 when one or two so nobody is singled out
  playerCount?: boolean
}
export interface DistributionDef {
  label: string
  definition: string
  buckets: readonly string[]
  bucketLabels?: Readonly<Record<string, string>>
}

export interface PlayerDefinitions {
  total: string
  active24h: string
  active7d: string
  new24h: string
  new7d: string
}

export interface AppMetricConfig {
  players: PlayerDefinitions
  playtime: string | null
  averagePlaytime?: boolean
  metrics: Readonly<Record<string, MetricDef>>
  distributions: Readonly<Record<string, DistributionDef>>
}

export type PulseSource = { kind: 'players' } | { kind: 'metric'; key: string }

export interface PulseLineDef {
  app: AppSlug
  source: PulseSource
  template: string
  // Used when the change is exactly 1
  singular: string
}

export interface MetricGroupSpec {
  group: MetricGroupKey
  label: string
  keys: string[]
}

export const GROUP_LABELS: Record<MetricGroupKey, string> = {
  play: 'Play',
  economy: 'Economy',
  facility: 'Facility',
  progress: 'Progress',
  events: 'Events',
  scores: 'Scores',
  community: 'Community'
}

export const PLAYER_FIELD_LABELS = {
  total: 'Players',
  active24h: 'Active 24h',
  active7d: 'Active 7d',
  new24h: 'New 24h',
  new7d: 'New 7d'
} as const

export const PLAYTIME_LABEL = 'Hours played'

export const AVERAGE_PLAYTIME = {
  label: 'Average hours per player',
  definition:
    'Hours played divided by players. Only shown where playtime covers the whole history of the game.'
} as const

export const ECOSYSTEM_METRICS = {
  unique_players: {
    label: 'Unique players',
    definition:
      'Identities in the Arkalon Network. Each player counts once, however many Arkalon apps they use.'
  },
  collective_playtime_seconds: {
    label: 'Hours played',
    definition:
      'Active play time added up across every game that measures it. Idle and offline time are not counted.'
  },
  games_live: {
    label: 'Games live',
    definition: 'Arkalon games currently reporting stats to Nexus.'
  },
  days_since_first_launch: {
    label: 'Days since first launch',
    definition: 'Whole days since the first Arkalon game opened to the public.'
  }
} as const

export const APP_METRICS: Record<AppSlug, AppMetricConfig> = {
  network: {
    players: {
      total:
        'Identities in the Arkalon Network, one per player across every Arkalon app.',
      active24h:
        'Identities seen by the hub from any Arkalon app in the last 24 hours.',
      active7d:
        'Identities seen by the hub from any Arkalon app in the last 7 days.',
      new24h: 'Identities created in the last 24 hours.',
      new7d: 'Identities created in the last 7 days.'
    },
    playtime: null,
    metrics: {
      friendships_total: {
        label: 'Friendships formed',
        group: 'community',
        kind: 'count',
        definition: 'Accepted friendships between players.'
      },
      messages_total: {
        label: 'Messages sent',
        group: 'community',
        kind: 'count',
        definition:
          'Messages sent between friends. Only the count is kept, never the content.'
      },
      ai_queries_total: {
        label: 'AI questions answered',
        group: 'community',
        kind: 'count',
        definition: 'Questions answered by Arkalon AI.'
      },
      nickname_rerolls_total: {
        label: 'Nickname rerolls',
        group: 'community',
        kind: 'count',
        definition: 'Times a player generated a new nickname.'
      }
    },
    distributions: {}
  },
  rps: {
    players: {
      total: 'Player accounts in RPS League.',
      active24h:
        'Players who placed at least one prediction in the last 24 hours.',
      active7d:
        'Players who placed at least one prediction in the last 7 days.',
      new24h: 'Accounts created in the last 24 hours.',
      new7d: 'Accounts created in the last 7 days.'
    },
    playtime:
      'Time from a play session first action to its last action. A session ends after 20 minutes without activity, and idle time is not counted.',
    metrics: {
      matches_total: {
        label: 'Matches',
        group: 'play',
        kind: 'count',
        definition:
          'Matches run in RPS League. Matches before December 10, 2026 are estimated at one every 5 seconds, since older match records are not kept.'
      },
      predictions_total: {
        label: 'Predictions',
        group: 'play',
        kind: 'count',
        definition: 'Predictions placed by players.'
      },
      laps_total: {
        label: 'Laps completed',
        group: 'play',
        kind: 'count',
        definition: 'Laps completed by players, added together.'
      },
      points_in_circulation: {
        label: 'Points in play',
        group: 'economy',
        kind: 'bigint',
        definition: 'Points currently held by all players together.'
      },
      relics_total: {
        label: 'Relics collected',
        group: 'progress',
        kind: 'count',
        definition: 'Relics collected by players.'
      },
      achievements_unlocked_total: {
        label: 'Achievements unlocked',
        group: 'progress',
        kind: 'count',
        definition: 'Achievements unlocked by players.'
      },
      world_bosses_spawned_total: {
        label: 'World Bosses spawned',
        group: 'events',
        kind: 'count',
        definition: 'World Bosses that have appeared.'
      },
      world_bosses_defeated_total: {
        label: 'World Bosses defeated',
        group: 'events',
        kind: 'count',
        definition:
          'World Bosses defeated by the community. Retreats are not counted.'
      },
      world_boss_chests_opened_total: {
        label: 'World Boss chests opened',
        group: 'events',
        kind: 'count',
        definition: 'Chests opened by players after World Boss fights.'
      },
      flash_events_caught_total: {
        label: 'Flash events caught',
        group: 'events',
        kind: 'count',
        definition: 'Flash events caught by players.'
      },
      festivals_triggered_total: {
        label: 'Festivals triggered',
        group: 'events',
        kind: 'count',
        definition: 'Festivals triggered by players.'
      },
      bonus_stages_played_total: {
        label: 'Bonus stages played',
        group: 'events',
        kind: 'count',
        definition: 'Bonus stages played by players.'
      },
      global_event_participations_total: {
        label: 'Global Event participations',
        group: 'events',
        kind: 'count',
        definition: 'Times players took part in a Global Event.'
      }
    },
    distributions: {
      relics_by_rarity: {
        label: 'Relics by rarity',
        definition: 'Collected relics grouped by rarity.',
        buckets: ['COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL'],
        bucketLabels: {
          COMMON: 'Common',
          RARE: 'Rare',
          EPIC: 'Epic',
          LEGENDARY: 'Legendary',
          MYTHICAL: 'Mythical'
        }
      },
      players_by_laps: {
        label: 'Players by laps',
        definition: 'Players grouped by how many laps they have completed.',
        buckets: ['0', '1', '2-4', '5-9', '10+']
      }
    }
  },
  daily: {
    players: {
      total: 'Player profiles in Arkalon Daily.',
      active24h: 'Players who submitted a result in the last 24 hours.',
      active7d: 'Players who submitted a result in the last 7 days.',
      new24h: 'Profiles created in the last 24 hours.',
      new7d: 'Profiles created in the last 7 days.'
    },
    playtime:
      'Time spent on puzzle attempts, as reported by the game and capped at 15 minutes per attempt. Trial runs are not counted.',
    averagePlaytime: true,
    metrics: {
      attempts_total: {
        label: 'Puzzles played',
        group: 'play',
        kind: 'count',
        definition: 'Puzzle attempts submitted, whether solved or failed.'
      },
      solved_total: {
        label: 'Puzzles solved',
        group: 'play',
        kind: 'count',
        definition: 'Puzzle attempts that were solved.'
      },
      attempts_today: {
        label: 'Played today',
        group: 'play',
        kind: 'count',
        definition: 'Attempts submitted for the puzzles of the current UTC day.'
      },
      perfect_scores_total: {
        label: 'Perfect scores',
        group: 'progress',
        kind: 'count',
        definition: 'Attempts that scored 100.'
      },
      active_streaks: {
        label: 'Active streaks',
        group: 'progress',
        kind: 'count',
        definition:
          'Daily streaks still alive: the player scored 15 or more in that category today or yesterday (UTC).'
      },
      full_clear_days_total: {
        label: 'Full clear days',
        group: 'progress',
        kind: 'count',
        definition: 'Days on which a player completed all five categories.'
      },
      trial_runs_total: {
        label: 'Trial runs completed',
        group: 'progress',
        kind: 'count',
        definition: 'Trial runs completed by players.'
      },
      avg_score_recall: {
        label: 'Average score, Recall',
        group: 'scores',
        kind: 'decimal',
        definition: 'Mean score of Recall attempts, from 0 to 100.'
      },
      avg_score_surge: {
        label: 'Average score, Surge',
        group: 'scores',
        kind: 'decimal',
        definition: 'Mean score of Surge attempts, from 0 to 100.'
      },
      avg_score_cipher: {
        label: 'Average score, Cipher',
        group: 'scores',
        kind: 'decimal',
        definition: 'Mean score of Cipher attempts, from 0 to 100.'
      },
      avg_score_strike: {
        label: 'Average score, Strike',
        group: 'scores',
        kind: 'decimal',
        definition: 'Mean score of Strike attempts, from 0 to 100.'
      },
      avg_score_depths: {
        label: 'Average score, Depths',
        group: 'scores',
        kind: 'decimal',
        definition: 'Mean score of Depths attempts, from 0 to 100.'
      }
    },
    distributions: {
      attempts_by_category: {
        label: 'Attempts by category',
        definition: 'Puzzle attempts grouped by category.',
        buckets: ['recall', 'surge', 'cipher', 'strike', 'depths'],
        bucketLabels: {
          recall: 'Recall',
          surge: 'Surge',
          cipher: 'Cipher',
          strike: 'Strike',
          depths: 'Depths'
        }
      },
      score_bands: {
        label: 'Score bands',
        definition: 'Puzzle attempts grouped by score.',
        buckets: ['0-19', '20-39', '40-59', '60-79', '80-99', '100']
      }
    }
  },
  labs: {
    players: {
      total: 'Player profiles in Arkalon Labs.',
      active24h: 'Players seen in Arkalon Labs in the last 24 hours.',
      active7d: 'Players seen in Arkalon Labs in the last 7 days.',
      new24h: 'Profiles created in the last 24 hours.',
      new7d: 'Profiles created in the last 7 days.'
    },
    playtime:
      'Seconds with the game open in a visible tab. Offline progress is not counted.',
    averagePlaytime: true,
    metrics: {
      rp_all_time_sum: {
        label: 'RP all time',
        group: 'economy',
        kind: 'bigint',
        definition:
          'Research Points earned by all players across their whole history, added together.'
      },
      rp_current_sum: {
        label: 'RP current',
        group: 'economy',
        kind: 'bigint',
        definition: 'Research Points players currently hold, added together.'
      },
      ar_total: {
        label: 'Arkalon Resonance',
        group: 'economy',
        kind: 'bigint',
        definition: 'Arkalon Resonance held by all players together.'
      },
      cf_total: {
        label: 'Chronal Fractures',
        group: 'economy',
        kind: 'bigint',
        definition: 'Chronal Fractures held by all players together.'
      },
      os_total: {
        label: 'Omni Spars',
        group: 'economy',
        kind: 'bigint',
        definition: 'Omni Spars held by all players together.'
      },
      dust_total: {
        label: 'Artifact Dust',
        group: 'economy',
        kind: 'bigint',
        definition: 'Artifact Dust held by all players together.'
      },
      op_total: {
        label: 'Operation Points',
        group: 'economy',
        kind: 'bigint',
        definition: 'Operation Points held by all players together.'
      },
      buildings_total: {
        label: 'Buildings',
        group: 'facility',
        kind: 'count',
        definition: 'Generators and synthesizers owned by all players.'
      },
      generators_total: {
        label: 'Generators',
        group: 'facility',
        kind: 'count',
        definition: 'Generators owned by all players.'
      },
      synthesizers_total: {
        label: 'Synthesizers',
        group: 'facility',
        kind: 'count',
        definition: 'Synthesizers owned by all players.'
      },
      probes_total: {
        label: 'Excavation probes',
        group: 'facility',
        kind: 'count',
        definition: 'Excavation probes owned by all players.'
      },
      offline_seconds_total: {
        label: 'Facility hours run while players were away',
        group: 'facility',
        kind: 'seconds',
        definition:
          'Offline progress time credited to facilities. It is shown separately and never added to hours played.'
      },
      prestiges_total: {
        label: 'Prestiges',
        group: 'progress',
        kind: 'count',
        definition: 'Prestige resets of all three tiers, added together.'
      },
      prestige_t1_total: {
        label: 'Tier 1 prestiges',
        group: 'progress',
        kind: 'count',
        definition: 'Tier 1 prestige resets.'
      },
      prestige_t2_total: {
        label: 'Tier 2 prestiges',
        group: 'progress',
        kind: 'count',
        definition: 'Tier 2 prestige resets.'
      },
      prestige_t3_total: {
        label: 'Tier 3 prestiges',
        group: 'progress',
        kind: 'count',
        definition: 'Tier 3 prestige resets.'
      },
      tech_nodes_total: {
        label: 'Research nodes unlocked',
        group: 'progress',
        kind: 'count',
        definition: 'Research nodes completed by players.'
      },
      anomalies_resolved_total: {
        label: 'Anomalies resolved',
        group: 'progress',
        kind: 'count',
        definition: 'Anomalies resolved by players.'
      },
      megaprojects_total: {
        label: 'Megaprojects completed',
        group: 'progress',
        kind: 'count',
        definition: 'Megaprojects completed by players.'
      },
      dyson_total: {
        label: 'Dyson Swarm levels',
        group: 'progress',
        kind: 'count',
        definition: 'Dyson Swarm levels reached by players, added together.'
      },
      challenge_tiers_completed_total: {
        label: 'Facility Challenge tiers cleared',
        group: 'progress',
        kind: 'count',
        definition: 'Facility Challenge tiers cleared by players.'
      },
      relics_owned_total: {
        label: 'Relics unlocked',
        group: 'progress',
        kind: 'count',
        definition: 'Relics unlocked by players.'
      },
      achievements_unlocked_total: {
        label: 'Achievements unlocked',
        group: 'progress',
        kind: 'count',
        definition: 'Achievements unlocked by players.'
      },
      capped_players: {
        label: 'Players at the RP cap',
        group: 'progress',
        kind: 'count',
        definition: 'Players whose all-time RP has reached 10^1000.',
        playerCount: true
      }
    },
    distributions: {
      players_by_era: {
        label: 'Players by era',
        definition: 'Players grouped by the era their all-time RP has reached.',
        buckets: ['1', '2', '3', '4', '5', '6', '7']
      },
      deepest_prestige: {
        label: 'Deepest prestige',
        definition:
          'Players grouped by the highest prestige tier they have reached.',
        buckets: ['none', 't1', 't2', 't3'],
        bucketLabels: {
          none: 'None',
          t1: 'T1',
          t2: 'T2',
          t3: 'T3'
        }
      }
    }
  }
}

export const PULSE_LINES: readonly PulseLineDef[] = [
  {
    app: 'network',
    source: { kind: 'players' },
    template: '+{n} new players joined the universe',
    singular: '+{n} new player joined the universe'
  },
  {
    app: 'rps',
    source: { kind: 'metric', key: 'predictions_total' },
    template: '+{n} predictions in RPS League',
    singular: '+{n} prediction in RPS League'
  },
  {
    app: 'rps',
    source: { kind: 'metric', key: 'world_bosses_defeated_total' },
    template: '+{n} World Bosses defeated in RPS League',
    singular: '+{n} World Boss defeated in RPS League'
  },
  {
    app: 'daily',
    source: { kind: 'metric', key: 'attempts_total' },
    template: '+{n} puzzles played in Arkalon Daily',
    singular: '+{n} puzzle played in Arkalon Daily'
  },
  {
    app: 'labs',
    source: { kind: 'metric', key: 'prestiges_total' },
    template: '+{n} prestiges in Arkalon Labs',
    singular: '+{n} prestige in Arkalon Labs'
  },
  {
    app: 'labs',
    source: { kind: 'metric', key: 'challenge_tiers_completed_total' },
    template: '+{n} Facility Challenge tiers cleared in Arkalon Labs',
    singular: '+{n} Facility Challenge tier cleared in Arkalon Labs'
  }
]

export function getMetricGroups(slug: AppSlug): MetricGroupSpec[] {
  const grouped = new Map<MetricGroupKey, string[]>()
  for (const [key, def] of Object.entries(APP_METRICS[slug].metrics)) {
    const keys = grouped.get(def.group) ?? []
    keys.push(key)
    grouped.set(def.group, keys)
  }
  return Array.from(grouped, ([group, keys]) => ({
    group,
    label: GROUP_LABELS[group],
    keys
  }))
}

export function isSmallPlayerCount(
  slug: AppSlug,
  key: string,
  value: string
): boolean {
  if (!APP_METRICS[slug].metrics[key]?.playerCount) return false
  return value === '1' || value === '2'
}