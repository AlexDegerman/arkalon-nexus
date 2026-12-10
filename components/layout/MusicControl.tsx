'use client'

import { Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  getMusicSettings,
  getServerMusicSettings,
  subscribeMusicSettings,
  updateMusicSettings
} from '@/lib/musicSettings'

export function MusicControl() {
  const settings = useSyncExternalStore(
    subscribeMusicSettings,
    getMusicSettings,
    getServerMusicSettings
  )
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handlePointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', handlePointer)
    return () => window.removeEventListener('pointerdown', handlePointer)
  }, [open])

  const Icon = settings.enabled ? Volume2 : VolumeX

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Music settings"
        aria-expanded={open}
        className="pill cursor-pointer"
      >
        <Icon className="size-3.5" />
        <span className="hidden sm:inline">Music</span>
      </button>
      {open && (
        <div className="panel absolute top-full right-0 z-30 mt-2 flex w-52 flex-col gap-3 p-3">
          <div className="flex items-center justify-between">
            <span className="label-mono">Background music</span>
            <button
              type="button"
              onClick={() =>
                updateMusicSettings({ enabled: !settings.enabled })
              }
              className="pill cursor-pointer"
            >
              {settings.enabled ? 'On' : 'Off'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.volume * 100)}
              onChange={(event) =>
                updateMusicSettings({
                  volume: Number(event.target.value) / 100
                })
              }
              disabled={!settings.enabled}
              aria-label="Music volume"
              className="h-1.5 w-full cursor-pointer accent-accent-nexus disabled:opacity-40"
            />
            <span className="w-9 text-right font-mono text-xs text-text-primary">
              {Math.round(settings.volume * 100)}%
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
