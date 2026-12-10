import { formatUtcShortDate } from '@/lib/format'

function shortDate(date: string): string {
  return formatUtcShortDate(new Date(`${date}T00:00:00Z`))
}

export function ChartDates({ from, to }: { from: string; to: string }) {
  return (
    <div className="mt-1 flex justify-between font-mono text-xs text-text-secondary">
      <span>{shortDate(from)}</span>
      <span>{shortDate(to)}</span>
    </div>
  )
}

export function ChartEmpty({ height }: { height: string }) {
  return (
    <div
      className={`flex items-center justify-center rounded-md border border-dashed border-border-default text-xs text-text-secondary ${height}`}
    >
      Not enough data yet
    </div>
  )
}
