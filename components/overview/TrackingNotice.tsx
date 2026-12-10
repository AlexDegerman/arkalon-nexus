import { Info } from 'lucide-react'
import { TRACKING_NOTICE_DAYS, TRACKING_START } from '@/constants/tracking'

const DAY_MS = 86_400_000

// asOf is the last collection time, so the notice hides on schedule without reading the clock
export function TrackingNotice({ asOf }: { asOf: string | null }) {
  const start = new Date(`${TRACKING_START}T00:00:00Z`)
  if (
    asOf !== null &&
    Date.parse(asOf) - start.getTime() > TRACKING_NOTICE_DAYS * DAY_MS
  ) {
    return null
  }

  const startLabel = start.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  })

  return (
    <p className="panel flex items-start gap-2 px-3 py-2 text-xs text-text-muted sm:px-4">
      <Info className="mt-0.5 size-3.5 shrink-0 text-accent-nexus" />
      <span>
        Nexus started recording on {startLabel}. Players, puzzles and Labs and
        Daily playtime include each app&apos;s full history. RPS League matches
        before that day are estimated, RPS League playtime and Arkalon AI
        questions count from that day, and the charts and pulse fill in as the
        days pass.
      </span>
    </p>
  )
}
