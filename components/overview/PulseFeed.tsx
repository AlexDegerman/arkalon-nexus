import { Activity } from 'lucide-react'
import { toAppSlug } from '@/constants/apps'
import { APP_STYLES } from '@/constants/appStyles'
import { BigValue } from '@/components/ui/BigValue'
import type { PulseLineView } from '@/types/stats'

const MAX_HOURS = 8

// The colored dot already names the app, so the trailing app name is dropped
function shortSuffix(suffix: string): string {
  return suffix.replace(/ in (RPS League|Arkalon \w+)$/, '')
}

function groupByHour(lines: PulseLineView[]) {
  const groups: { time: string; lines: PulseLineView[] }[] = []
  for (const line of lines) {
    const last = groups[groups.length - 1]
    if (last && last.time === line.time) last.lines.push(line)
    else groups.push({ time: line.time, lines: [line] })
  }
  return groups.slice(0, MAX_HOURS)
}

export function PulseFeed({ lines }: { lines: PulseLineView[] }) {
  const groups = groupByHour(lines)

  return (
    <section
      aria-label="Pulse"
      className="panel relative flex min-h-56 flex-1 flex-col p-3 sm:min-h-64 sm:p-4"
    >
      <header className="mb-3 flex items-center justify-between">
        <h2 className="label-mono flex items-center gap-2 text-accent-nexus">
          <Activity className="size-3.5" />
          Pulse // Last {MAX_HOURS} hours
        </h2>
        <span className="label-mono flex items-center gap-1.5 text-status-success">
          <span className="live-dot size-1.5 rounded-full bg-status-success" />
          Live
        </span>
      </header>
      <div className="relative flex-1">
        {groups.length === 0 ? (
          <p className="text-xs text-text-muted">
            No activity recorded in the last 24 hours.
          </p>
        ) : (
          <ol className="nexus-scroll absolute inset-0 flex flex-col gap-3 overflow-y-auto pr-1">
            {groups.map((group, index) => (
              <li
                key={group.time}
                className={`flex gap-3 text-xs ${index === 0 ? 'text-text-primary' : 'text-text-muted'}`}
              >
                <span className="w-16 shrink-0 font-mono text-[10px] leading-5 text-text-muted">
                  {group.time}
                </span>
                <span className="flex flex-wrap gap-x-3 gap-y-1 leading-5">
                  {group.lines.map((line) => {
                    const slug = toAppSlug(line.app)
                    return (
                      <span
                        key={line.key}
                        className="inline-flex items-center gap-1.5"
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: slug
                              ? APP_STYLES[slug].glow
                              : undefined
                          }}
                        />
                        <span>
                          {line.prefix}
                          <BigValue value={line.delta} />
                          {shortSuffix(line.suffix)}
                        </span>
                      </span>
                    )
                  })}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
