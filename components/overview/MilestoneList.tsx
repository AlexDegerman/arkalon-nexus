import { Trophy } from 'lucide-react'
import { formatUtcShortDate } from '@/lib/format'
import type { MilestoneView } from '@/types/stats'

export function MilestoneList({ milestones }: { milestones: MilestoneView[] }) {
  return (
    <section aria-label="Milestones" className="panel p-4">
      <h2 className="label-mono mb-3 flex items-center gap-2 text-accent-nexus">
        <Trophy className="size-3.5" />
        Milestones
      </h2>
      {milestones.length === 0 ? (
        <p className="text-xs text-text-muted">No milestones reached yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {milestones.map((milestone) => (
            <li
              key={milestone.id}
              className={`flex items-baseline justify-between gap-3 text-xs ${milestone.backfilled ? 'opacity-60' : ''}`}
            >
              <span className="text-text-primary">{milestone.label}</span>
              {milestone.backfilled ? (
                <span className="label-mono shrink-0">Pre-tracking</span>
              ) : (
                <span className="shrink-0 font-mono text-[10px] text-text-muted">
                  {formatUtcShortDate(new Date(milestone.observedAt))}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
