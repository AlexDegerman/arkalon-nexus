'use client'

import { useSyncExternalStore } from 'react'
import { useBGM } from '@/hooks/useBGM'
import {
  getMusicSettings,
  getServerMusicSettings,
  subscribeMusicSettings
} from '@/lib/musicSettings'

// Lives in the root layout so playback survives page navigation
export function MusicPlayer() {
  const settings = useSyncExternalStore(
    subscribeMusicSettings,
    getMusicSettings,
    getServerMusicSettings
  )
  useBGM(settings)
  return null
}
