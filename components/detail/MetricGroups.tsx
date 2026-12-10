import { BigValue } from '@/components/ui/BigValue'
import { SectionTitle } from '@/components/ui/SectionTitle'
import type { MetricGroupView } from '@/types/stats'

export function MetricGroups({ groups }: { groups: MetricGroupView[] }) {
  return (
    <>
      {groups.map((group) => (
        <section key={group.key}>
          <SectionTitle>{group.label}</SectionTitle>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {group.metrics.map((metric) => (
              <div
                key={metric.key}
                className="rounded-lg border border-border-default bg-bg-elevated p-4"
              >
                <dt className="text-xs text-text-secondary">{metric.label}</dt>
                <dd className="mt-1 text-xl font-semibold">
                  <BigValue value={metric.value} kind={metric.kind} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  )
}
