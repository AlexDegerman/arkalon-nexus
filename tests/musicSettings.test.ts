import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function makeStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial))
  return {
    getItem: vi.fn((key: string) => store.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store.set(key, value)
    }),
    removeItem: vi.fn((key: string) => {
      store.delete(key)
    }),
    clear: vi.fn(() => {
      store.clear()
    }),
    key: vi.fn((index: number) => Array.from(store.keys())[index] ?? null),
    get length() {
      return store.size
    }
  }
}

describe('musicSettings', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns defaults when nothing is stored', async () => {
    vi.stubGlobal('localStorage', makeStorage())
    const { getMusicSettings } = await import('@/lib/musicSettings')

    expect(getMusicSettings()).toEqual({ enabled: true, volume: 0.4 })
  })

  it('reads stored settings', async () => {
    vi.stubGlobal(
      'localStorage',
      makeStorage({
        nexus_music: JSON.stringify({ enabled: false, volume: 0.75 })
      })
    )
    const { getMusicSettings } = await import('@/lib/musicSettings')

    expect(getMusicSettings()).toEqual({ enabled: false, volume: 0.75 })
  })

  it('falls back to defaults on invalid JSON', async () => {
    vi.stubGlobal('localStorage', makeStorage({ nexus_music: '{not-json' }))
    const { getMusicSettings } = await import('@/lib/musicSettings')

    expect(getMusicSettings()).toEqual({ enabled: true, volume: 0.4 })
  })

  it('clamps volume to 0..1 and ignores wrong types per field', async () => {
    vi.stubGlobal(
      'localStorage',
      makeStorage({
        nexus_music: JSON.stringify({ enabled: 'yes', volume: 2.5 })
      })
    )
    const { getMusicSettings } = await import('@/lib/musicSettings')

    expect(getMusicSettings()).toEqual({ enabled: true, volume: 1 })
  })

  it('updateMusicSettings persists and notifies subscribers', async () => {
    const storage = makeStorage()
    vi.stubGlobal('localStorage', storage)
    const { getMusicSettings, subscribeMusicSettings, updateMusicSettings } =
      await import('@/lib/musicSettings')

    const listener = vi.fn()
    subscribeMusicSettings(listener)
    updateMusicSettings({ volume: 0.8 })

    expect(getMusicSettings()).toEqual({ enabled: true, volume: 0.8 })
    expect(storage.setItem).toHaveBeenCalledWith(
      'nexus_music',
      JSON.stringify({ enabled: true, volume: 0.8 })
    )
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('unsubscribing stops notifications', async () => {
    vi.stubGlobal('localStorage', makeStorage())
    const { subscribeMusicSettings, updateMusicSettings } =
      await import('@/lib/musicSettings')

    const listener = vi.fn()
    const unsubscribe = subscribeMusicSettings(listener)
    unsubscribe()
    updateMusicSettings({ enabled: false })

    expect(listener).not.toHaveBeenCalled()
  })

  it('when setItem throws, settings still update in memory and subscribers are notified', async () => {
    const storage = makeStorage()
    storage.setItem.mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    vi.stubGlobal('localStorage', storage)
    const { getMusicSettings, subscribeMusicSettings, updateMusicSettings } =
      await import('@/lib/musicSettings')

    const listener = vi.fn()
    subscribeMusicSettings(listener)
    updateMusicSettings({ enabled: false })

    expect(getMusicSettings()).toEqual({ enabled: false, volume: 0.4 })
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('getServerMusicSettings always returns the defaults', async () => {
    vi.stubGlobal(
      'localStorage',
      makeStorage({
        nexus_music: JSON.stringify({ enabled: false, volume: 0.1 })
      })
    )
    const { getServerMusicSettings } = await import('@/lib/musicSettings')

    expect(getServerMusicSettings()).toEqual({ enabled: true, volume: 0.4 })
  })
})
