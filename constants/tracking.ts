import type { AppSlug } from '@/constants/apps'

// The day Nexus started recording; listed counters count only from this date
export const TRACKING_START = '2026-12-10'
export const TRACKING_START_LABEL = 'Dec 10'

// The launch notice is shown while history is still short
export const TRACKING_NOTICE_DAYS = 30

const COUNTED_SINCE_START: Partial<Record<AppSlug, readonly string[]>> = {
  network: ['ai_queries_total', 'nickname_rerolls_total']
}

export function isCountedSinceStart(slug: AppSlug, key: string): boolean {
  return COUNTED_SINCE_START[slug]?.includes(key) ?? false
}
