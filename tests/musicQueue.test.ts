import { afterEach, describe, expect, it, vi } from 'vitest'
import { BGM_TRACKS } from '@/constants/music'
import { drawTrack } from '@/lib/musicQueue'

describe('musicQueue', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('never returns the track that just played', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const result = drawTrack(BGM_TRACKS, BGM_TRACKS[0])
    expect(result.src).not.toBe(BGM_TRACKS[0])
  })

  it('plays every track once per round before any repeats', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    let queue: readonly string[] = BGM_TRACKS
    let last: string | null = null
    const seen: string[] = []

    for (let i = 0; i < BGM_TRACKS.length; i++) {
      const drawn = drawTrack(queue, last)
      seen.push(drawn.src)
      queue = drawn.queue
      last = drawn.src
    }

    expect(new Set(seen)).toEqual(new Set(BGM_TRACKS))
  })

  it('refills from all tracks except the one that just finished when the queue is empty', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const last = BGM_TRACKS[1]
    const drawn = drawTrack([], last)

    expect(drawn.src).not.toBe(last)
    expect(drawn.queue).toHaveLength(BGM_TRACKS.length - 1)
    expect(drawn.queue).toContain(last)
    expect(drawn.queue).not.toContain(drawn.src)
  })

  it('removes the drawn track from the returned queue', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const drawn = drawTrack(BGM_TRACKS, null)

    expect(drawn.queue).not.toContain(drawn.src)
    expect(drawn.queue).toHaveLength(BGM_TRACKS.length - 1)
  })
})
