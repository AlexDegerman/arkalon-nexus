import type { AppStatus } from '@/types/stats'

const LABELS: Record<AppStatus, string> = {
  online: 'Online',
  degraded: 'Degraded',
  offline: 'Offline'
}

const SHAPES: Record<AppStatus, string> = {
  online: 'bg-status-success',
  degraded: 'bg-status-warning',
  offline: 'border-2 border-status-error'
}

export function statusLabel(status: AppStatus): string {
  return LABELS[status]
}

export function StatusDot({ status }: { status: AppStatus }) {
  return (
    <span
      role="img"
      aria-label={LABELS[status]}
      className={`inline-block size-2 shrink-0 rounded-full ${SHAPES[status]}`}
    />
  )
}
