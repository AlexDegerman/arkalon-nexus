import { BigValue } from '@/components/ui/BigValue'
import { AppSlug } from '@/constants/apps'
import { isSmallPlayerCount } from '@/constants/metrics'
import { isCountedSinceStart, TRACKING_START_LABEL } from '@/constants/tracking'
import type { MetricGroupView } from '@/types/stats'

interface MetricGroupsProps {
  slug: AppSlug
  groups: MetricGroupView[]
}

export function MetricGroups({ slug, groups }: MetricGroupsProps) {
  return (
    <>
      {groups.map((group) => (
        <section key={group.key} className="panel mb-4 break-inside-avoid p-4">
          <h2 className="label-mono mb-2 text-(--glow)">{group.label}</h2>
          <dl className="flex flex-col divide-y divide-border-default/60">
            {group.metrics.map((metric) => (
              <div
                key={metric.key}
                className="flex items-baseline justify-between gap-3 py-1.5"
              >
                <dt className="min-w-0 text-xs text-text-muted">
                  {metric.label}
                  {isCountedSinceStart(slug, metric.key) && (
                    <span className="ml-1.5 font-mono text-[9px]">
                      since {TRACKING_START_LABEL}
                    </span>
                  )}
                </dt>
                <dd className="shrink-0 text-sm font-semibold text-text-primary">
                  {isSmallPlayerCount(slug, metric.key, metric.value) ? (
                    <span className="font-mono">{'<3'}</span>
                  ) : (
                    <BigValue value={metric.value} kind={metric.kind} />
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  )
}
