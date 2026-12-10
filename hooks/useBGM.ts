'use client'

import { useEffect, useRef } from 'react'
import { BGM_TRACKS } from '@/constants/music'
import type { MusicSettings } from '@/lib/musicSettings'

const FADE_MS = 1000
const FADE_STEPS = 20
const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchend'] as const

// Shuffled rounds of every track, never repeating the one that just finished
function drawTrack(
  queue: readonly string[],
  last: string | null
): { src: string; queue: string[] } {
  const remaining = queue.filter((src) => src !== last)
  const source =
    remaining.length > 0 ? remaining : BGM_TRACKS.filter((src) => src !== last)
  const src = source[Math.floor(Math.random() * source.length)] ?? BGM_TRACKS[0]
  const refill = remaining.length === 0 ? BGM_TRACKS : remaining
  return { src, queue: refill.filter((item) => item !== src) }
}

export function useBGM({ enabled, volume }: MusicSettings) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fadeRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const queueRef = useRef<readonly string[]>(BGM_TRACKS)
  const lastRef = useRef<string | null>(null)
  const volumeRef = useRef(volume)

  useEffect(() => {
    volumeRef.current = volume
    const audio = audioRef.current
    if (audio && !audio.paused && !fadeRef.current) audio.volume = volume
  }, [volume])

  useEffect(() => {
    if (!enabled) return
    let audio: HTMLAudioElement | null = null
    let disposed = false

    const clearFade = () => {
      if (fadeRef.current) clearInterval(fadeRef.current)
      fadeRef.current = null
    }

    const fadeIn = (target: HTMLAudioElement) => {
      clearFade()
      const timer = setInterval(() => {
        const goal = volumeRef.current
        const step = Math.max(0.01, goal / FADE_STEPS)
        if (target.volume < goal - step) {
          target.volume = Math.min(goal, target.volume + step)
        } else {
          target.volume = goal
          clearInterval(timer)
          if (fadeRef.current === timer) fadeRef.current = null
        }
      }, FADE_MS / FADE_STEPS)
      fadeRef.current = timer
    }

    const playNext = () => {
      if (disposed) return
      const drawn = drawTrack(queueRef.current, lastRef.current)
      queueRef.current = drawn.queue
      lastRef.current = drawn.src

      const next = new Audio(drawn.src)
      next.volume = 0
      next.addEventListener('ended', playNext)
      audio = next
      audioRef.current = next
      next
        .play()
        .then(() => fadeIn(next))
        .catch(() => {
          // Autoplay blocked, retried on the first interaction
        })
    }

    // Browsers block autoplay until the visitor interacts with the page
    const unlock = () => {
      const current = audio
      if (!current || !current.paused || current.ended) return
      current
        .play()
        .then(() => fadeIn(current))
        .catch(() => {
          // Still blocked, wait for the next interaction
        })
    }

    playNext()
    UNLOCK_EVENTS.forEach((event) =>
      window.addEventListener(event, unlock, { passive: true })
    )

    return () => {
      disposed = true
      clearFade()
      UNLOCK_EVENTS.forEach((event) =>
        window.removeEventListener(event, unlock)
      )
      if (audio) {
        audio.removeEventListener('ended', playNext)
        audio.pause()
      }
      audioRef.current = null
    }
  }, [enabled])
}
