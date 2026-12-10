import 'server-only'
import { APP_SLUGS, type AppSlug } from '@/constants/apps'
import { getPool } from '@/lib/db'
import { getAppInternalUrl, getInternalSecret } from '@/lib/env'
import { recordMilestones, type PayloadMap } from '@/lib/milestones'
import { statsPayloadSchema } from '@/lib/statsSchema'
import { clearView } from '@/lib/viewCache'
import type {
  AppStatus,
  AppStatusRow,
  FailureReason,
  StatsPayload
} from '@/types/stats'

const REQUEST_TIMEOUT_MS = 8000
const DEGRADED_LATENCY_MS = 3000
const MAX_BODY_BYTES = 256 * 1024

type FetchResult =
  | {
      valid: true
      payload: StatsPayload
      status: AppStatus
      latencyMs: number
    }
  | {
      valid: false
      status: AppStatus
      reason: FailureReason
      latencyMs: number | null
    }

export interface AppCollectionSummary {
  app: AppSlug
  status: AppStatus
  reason: FailureReason | null
}

export interface CollectionSummary {
  apps: AppCollectionSummary[]
}

const state = globalThis as unknown as { __nexusCollecting?: boolean }

function describe(error: unknown): string {
  return error instanceof Error ? error.message : 'unknown error'
}

async function fetchApp(slug: AppSlug): Promise<FetchResult> {
  const url = `${getAppInternalUrl(slug)}/api/internal/nexus-stats`
  const secret = getInternalSecret()
  const startedAt = Date.now()
  let latencyMs: number | null = null
  let body: string

  try {
    const response = await fetch(url, {
      headers: { 'x-internal-secret': secret },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: 'no-store'
    })
    latencyMs = Date.now() - startedAt

    if (!response.ok) {
      return {
        valid: false,
        status: 'offline',
        reason: `http_${response.status}`,
        latencyMs
      }
    }

    const declared = Number(response.headers.get('content-length') ?? 0)
    if (declared > MAX_BODY_BYTES) {
      return { valid: false, status: 'degraded', reason: 'oversize', latencyMs }
    }

    body = await response.text()
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      (error.name === 'TimeoutError' || error.name === 'AbortError')
    return {
      valid: false,
      status: 'offline',
      reason: timedOut ? 'timeout' : 'network',
      latencyMs
    }
  }

  if (Buffer.byteLength(body) > MAX_BODY_BYTES) {
    return { valid: false, status: 'degraded', reason: 'oversize', latencyMs }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(body)
  } catch {
    return {
      valid: false,
      status: 'degraded',
      reason: 'invalid_payload',
      latencyMs
    }
  }

  const result = statsPayloadSchema.safeParse(parsed)
  if (!result.success || result.data.app !== slug) {
    return {
      valid: false,
      status: 'degraded',
      reason: 'invalid_payload',
      latencyMs
    }
  }

  return {
    valid: true,
    payload: result.data,
    status: latencyMs >= DEGRADED_LATENCY_MS ? 'degraded' : 'online',
    latencyMs
  }
}

async function persistResult(
  slug: AppSlug,
  result: FetchResult
): Promise<void> {
  const pool = getPool()

  if (!result.valid) {
    // Keeps the last good payload in place
    await pool.query(
      `
      INSERT INTO app_status (
        app_slug,
        status,
        last_checked_at,
        latency_ms,
        failure_reason
      )
      VALUES (
        $1,
        $2,
        now(),
        $3,
        $4
      )
      ON CONFLICT (app_slug) DO UPDATE
      SET
        status = EXCLUDED.status,
        last_checked_at = EXCLUDED.last_checked_at,
        latency_ms = EXCLUDED.latency_ms,
        failure_reason = EXCLUDED.failure_reason
      `,
      [slug, result.status, result.latencyMs, result.reason]
    )
    return
  }

  const payloadJson = JSON.stringify(result.payload)

  await pool.query(
    `
    INSERT INTO app_status (
      app_slug,
      status,
      last_checked_at,
      last_ok_at,
      latency_ms,
      failure_reason,
      payload,
      payload_at
    )
    VALUES (
      $1,
      $2,
      now(),
      now(),
      $3,
      NULL,
      $4,
      now()
    )
    ON CONFLICT (app_slug) DO UPDATE
    SET
      status = EXCLUDED.status,
      last_checked_at = EXCLUDED.last_checked_at,
      last_ok_at = EXCLUDED.last_ok_at,
      latency_ms = EXCLUDED.latency_ms,
      failure_reason = NULL,
      payload = EXCLUDED.payload,
      payload_at = EXCLUDED.payload_at
    `,
    [slug, result.status, result.latencyMs, payloadJson]
  )

  await pool.query(
    `
    INSERT INTO stat_snapshots (
      app_slug,
      granularity,
      bucket,
      payload
    )
    VALUES
      (
        $1,
        'hour',
        date_trunc('hour', now()),
        $2::jsonb
      ),
      (
        $1,
        'day',
        date_trunc('day', now(), 'UTC'),
        $2::jsonb
      )
    ON CONFLICT (app_slug, granularity, bucket) DO NOTHING
    `,
    [slug, payloadJson]
  )
}

async function collectApp(slug: AppSlug): Promise<AppCollectionSummary> {
  const result = await fetchApp(slug)

  try {
    await persistResult(slug, result)
  } catch (error) {
    console.error(`[collector] ${slug} write failed`, describe(error))
  }

  return {
    app: slug,
    status: result.status,
    reason: result.valid ? null : result.reason
  }
}

function toAppSlug(value: string): AppSlug | null {
  return APP_SLUGS.find((slug) => slug === value) ?? null
}

async function loadPayloads(): Promise<PayloadMap> {
  const result = await getPool().query<
    Pick<AppStatusRow, 'app_slug' | 'payload'>
  >(
    `
    SELECT
      app_slug,
      payload
    FROM app_status
    WHERE payload IS NOT NULL
    `
  )

  const payloads: PayloadMap = {}
  for (const row of result.rows) {
    const slug = toAppSlug(row.app_slug)
    if (slug && row.payload) payloads[slug] = row.payload
  }
  return payloads
}

// Returns null when a run is already active
export async function runCollection(): Promise<CollectionSummary | null> {
  if (state.__nexusCollecting) return null
  state.__nexusCollecting = true

  try {
    const settled = await Promise.allSettled(
      APP_SLUGS.map((slug) => collectApp(slug))
    )

    const apps: AppCollectionSummary[] = []
    settled.forEach((outcome, index) => {
      if (outcome.status === 'fulfilled') {
        apps.push(outcome.value)
      } else {
        console.error(
          `[collector] ${APP_SLUGS[index]} failed`,
          describe(outcome.reason)
        )
      }
    })

    try {
      await recordMilestones(await loadPayloads())
    } catch (error) {
      console.error('[collector] milestones failed', describe(error))
    }

    clearView()
    return { apps }
  } finally {
    state.__nexusCollecting = false
  }
}
