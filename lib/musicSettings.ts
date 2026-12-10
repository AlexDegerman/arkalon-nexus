import { BGM_DEFAULT_VOLUME } from '@/constants/music'

export interface MusicSettings {
  enabled: boolean
  volume: number
}

const STORAGE_KEY = 'nexus_music'
const DEFAULT_SETTINGS: MusicSettings = {
  enabled: true,
  volume: BGM_DEFAULT_VOLUME
}

let current: MusicSettings | null = null
const listeners = new Set<() => void>()

function readStored(): MusicSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw) as Partial<MusicSettings>
    return {
      enabled:
        typeof parsed.enabled === 'boolean'
          ? parsed.enabled
          : DEFAULT_SETTINGS.enabled,
      volume:
        typeof parsed.volume === 'number'
          ? Math.max(0, Math.min(1, parsed.volume))
          : DEFAULT_SETTINGS.volume
    }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function getMusicSettings(): MusicSettings {
  if (!current) current = readStored()
  return current
}

export function getServerMusicSettings(): MusicSettings {
  return DEFAULT_SETTINGS
}

export function subscribeMusicSettings(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function updateMusicSettings(patch: Partial<MusicSettings>): void {
  current = { ...getMusicSettings(), ...patch }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  } catch {
    // Storage can be unavailable in private modes
  }
  listeners.forEach((listener) => listener())
}
