import { formatUtcShortDate } from '@/lib/format'
import type { MilestoneView } from '@/types/stats'

export function MilestoneList({ milestones }: { milestones: MilestoneView[] }) {
  if (milestones.length === 0) {
    return (
      <p className="text-xs text-text-secondary">No milestones reached yet.</p>
    )
  }

  return (
    <ul className="flex flex-col gap-2">
      {milestones.map((milestone) => (
        <li
          key={milestone.id}
          className="flex items-baseline justify-between gap-3 text-sm"
        >
          <span className="text-text-primary">{milestone.label}</span>
          <span className="shrink-0 text-xs text-text-secondary">
            {milestone.backfilled
              ? 'Before tracking began'
              : formatUtcShortDate(new Date(milestone.observedAt))}
          </span>
        </li>
      ))}
    </ul>
  )
}
