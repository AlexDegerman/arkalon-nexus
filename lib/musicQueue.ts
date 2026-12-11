import { BGM_TRACKS } from '@/constants/music'

// Shuffled rounds of every track, never repeating the one that just finished
export function drawTrack(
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
