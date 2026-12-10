import type { AppSlug } from '@/constants/apps'

export interface AppStyle {
  icon: string
  short: string
  titleClass: string
  glow: string
}

// Visual identity per app, matching each app's own title styling
export const APP_STYLES: Record<AppSlug, AppStyle> = {
  network: {
    icon: '/apps/network.svg',
    short: 'Network',
    titleClass: 'g-dqgs',
    glow: '#a855f7'
  },
  rps: {
    icon: '/apps/rps.png',
    short: 'RPS',
    titleClass: 'title-rps',
    glow: '#f59e0b'
  },
  daily: {
    icon: '/apps/daily.svg',
    short: 'Daily',
    titleClass: 'title-daily',
    glow: '#00ff66'
  },
  labs: {
    icon: '/apps/labs.svg',
    short: 'Labs',
    titleClass: 'title-labs',
    glow: '#00f0ff'
  }
}
