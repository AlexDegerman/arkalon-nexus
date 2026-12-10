import type { z } from 'zod'
import type { statsPayloadSchema } from '@/lib/statsSchema'

export type StatsPayload = z.infer<typeof statsPayloadSchema>

export type AppStatus = 'online' | 'degraded' | 'offline'

export type SnapshotGranularity = 'hour' | 'day'

export type FailureReason =
  | 'timeout'
  | 'network'
  | 'invalid_payload'
  | 'oversize'
  | `http_${number}`

export interface AppStatusRow {
  app_slug: string
  status: AppStatus
  last_checked_at: Date
  last_ok_at: Date | null
  latency_ms: number | null
  failure_reason: FailureReason | null
  payload: StatsPayload | null
  payload_at: Date | null
}

export interface StatSnapshotRow {
  app_slug: string
  granularity: SnapshotGranularity
  bucket: Date
  payload: StatsPayload
}

export interface MilestoneRow {
  id: string
  scope: string
  metric_key: string
  threshold: string
  label: string
  backfilled: boolean
  observed_at: Date
}
