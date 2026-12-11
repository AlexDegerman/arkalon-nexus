import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { APP_SLUGS, APPS, type AppSlug } from '@/constants/apps'
import { makePayload } from './fixtures'

const { query, recordMilestones, clearView } = vi.hoisted(() => ({
  query: vi.fn(),
  recordMilestones: vi.fn(),
  clearView: vi.fn()
}))

vi.mock('@/lib/db', () => ({ getPool: () => ({ query }) }))
vi.mock('@/lib/milestones', () => ({ recordMilestones }))
vi.mock('@/lib/viewCache', () => ({ clearView }))

import { runCollection } from '@/lib/collector'

function slugFromUrl(url: string): AppSlug {
  const match = APP_SLUGS.find((slug) => url.startsWith(APPS[slug].internalUrl))
  return match ?? 'network'
}

describe('collector', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    delete (globalThis as unknown as { __nexusCollecting?: boolean })
      .__nexusCollecting
    vi.stubEnv('INTERNAL_SERVICE_SECRET', 'test-secret')
    vi.stubGlobal('fetch', fetchMock)
    query.mockReset().mockResolvedValue({ rows: [] })
    recordMilestones.mockReset().mockResolvedValue(undefined)
    clearView.mockReset()
    fetchMock.mockReset().mockImplementation(async (url: string) => {
      const slug = slugFromUrl(url)
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('a valid payload gives online, upserts app_status with the payload and inserts hourly and daily snapshots', async () => {
    const summary = await runCollection()

    expect(summary?.apps.every((app) => app.status === 'online')).toBe(true)

    const statusUpserts = query.mock.calls.filter(([sql]) =>
      String(sql).includes('INSERT INTO app_status')
    )
    const snapshotInserts = query.mock.calls.filter(([sql]) =>
      String(sql).includes('INSERT INTO stat_snapshots')
    )
    expect(statusUpserts).toHaveLength(4)
    expect(statusUpserts[0][1]).toHaveLength(4)
    expect(snapshotInserts).toHaveLength(4)
    expect(String(snapshotInserts[0][0])).toContain("'hour'")
    expect(String(snapshotInserts[0][0])).toContain("'day'")
  })

  it('requests <internalUrl>/api/internal/nexus-stats with the x-internal-secret header', async () => {
    await runCollection()

    const calls = fetchMock.mock.calls.map(([url, init]) => ({
      url: String(url),
      secret: new Headers((init as RequestInit).headers).get(
        'x-internal-secret'
      )
    }))

    for (const slug of APP_SLUGS) {
      expect(calls).toContainEqual({
        url: `${APPS[slug].internalUrl}/api/internal/nexus-stats`,
        secret: 'test-secret'
      })
    }
  })

  it('uses the NEXUS_URL_<SLUG> override when set', async () => {
    vi.stubEnv('NEXUS_URL_RPS', 'http://override-rps:9000')
    fetchMock.mockImplementation(async (url: string) => {
      const slug = url.startsWith('http://override-rps:9000')
        ? 'rps'
        : slugFromUrl(url)
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })

    await runCollection()

    const urls = fetchMock.mock.calls.map(([url]) => String(url))
    expect(urls).toContain('http://override-rps:9000/api/internal/nexus-stats')
  })

  it('a response of 3000 ms or slower gives degraded and the payload is still stored', async () => {
    let now = 1000
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    fetchMock.mockImplementation(async (url: string) => {
      await Promise.resolve()
      now = 4000
      return new Response(JSON.stringify(makePayload(slugFromUrl(url))), {
        status: 200
      })
    })

    const summary = await runCollection()

    expect(summary?.apps.every((app) => app.status === 'degraded')).toBe(true)
    const snapshotInserts = query.mock.calls.filter(([sql]) =>
      String(sql).includes('INSERT INTO stat_snapshots')
    )
    expect(snapshotInserts).toHaveLength(4)
  })

  it('an HTTP error gives offline with reason http_<status> and writes neither payload nor snapshot', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const slug = slugFromUrl(url)
      if (slug === 'rps') return new Response('error', { status: 502 })
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })

    const summary = await runCollection()
    const rps = summary?.apps.find((app) => app.app === 'rps')

    expect(rps).toEqual({ app: 'rps', status: 'offline', reason: 'http_502' })
    const rpsUpserts = query.mock.calls.filter(
      ([sql, params]) =>
        String(sql).includes('INSERT INTO app_status') && params?.[0] === 'rps'
    )
    expect(rpsUpserts[0][1]).toEqual([
      'rps',
      'offline',
      expect.any(Number),
      'http_502'
    ])
    const rpsSnapshots = query.mock.calls.filter(
      ([sql, params]) =>
        String(sql).includes('INSERT INTO stat_snapshots') &&
        params?.[0] === 'rps'
    )
    expect(rpsSnapshots).toHaveLength(0)
  })

  it('a TimeoutError or AbortError gives offline with reason timeout', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const slug = slugFromUrl(url)
      if (slug === 'rps') {
        throw new DOMException('timed out', 'TimeoutError')
      }
      if (slug === 'daily') {
        throw new DOMException('aborted', 'AbortError')
      }
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })

    const summary = await runCollection()
    expect(summary?.apps.find((app) => app.app === 'rps')).toEqual({
      app: 'rps',
      status: 'offline',
      reason: 'timeout'
    })
    expect(summary?.apps.find((app) => app.app === 'daily')).toEqual({
      app: 'daily',
      status: 'offline',
      reason: 'timeout'
    })
  })

  it('any other fetch error gives offline with reason network', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const slug = slugFromUrl(url)
      if (slug === 'rps') throw new TypeError('connect ECONNREFUSED')
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })

    const summary = await runCollection()
    expect(summary?.apps.find((app) => app.app === 'rps')).toEqual({
      app: 'rps',
      status: 'offline',
      reason: 'network'
    })
  })

  it('invalid JSON gives degraded with reason invalid_payload', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const slug = slugFromUrl(url)
      if (slug === 'rps') return new Response('{bad json', { status: 200 })
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })

    const summary = await runCollection()
    expect(summary?.apps.find((app) => app.app === 'rps')).toEqual({
      app: 'rps',
      status: 'degraded',
      reason: 'invalid_payload'
    })
  })

  it('a schema failure gives degraded with reason invalid_payload', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const slug = slugFromUrl(url)
      if (slug === 'rps') {
        return new Response(JSON.stringify({ schemaVersion: 2 }), {
          status: 200
        })
      }
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })

    const summary = await runCollection()
    expect(summary?.apps.find((app) => app.app === 'rps')).toEqual({
      app: 'rps',
      status: 'degraded',
      reason: 'invalid_payload'
    })
  })

  it('a payload reporting a different app than the one requested gives invalid_payload', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const slug = slugFromUrl(url)
      if (slug === 'rps') {
        return new Response(JSON.stringify(makePayload('daily')), {
          status: 200
        })
      }
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })

    const summary = await runCollection()
    expect(summary?.apps.find((app) => app.app === 'rps')).toEqual({
      app: 'rps',
      status: 'degraded',
      reason: 'invalid_payload'
    })
  })

  it('a content-length over 256 KB gives degraded with reason oversize', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const slug = slugFromUrl(url)
      if (slug === 'rps') {
        return new Response('', {
          status: 200,
          headers: { 'content-length': String(256 * 1024 + 1) }
        })
      }
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })

    const summary = await runCollection()
    expect(summary?.apps.find((app) => app.app === 'rps')).toEqual({
      app: 'rps',
      status: 'degraded',
      reason: 'oversize'
    })
  })

  it('a body over 256 KB without a length header gives oversize', async () => {
    fetchMock.mockImplementation(async (url: string) => {
      const slug = slugFromUrl(url)
      if (slug === 'rps') {
        return new Response('x'.repeat(256 * 1024 + 1), { status: 200 })
      }
      return new Response(JSON.stringify(makePayload(slug)), { status: 200 })
    })

    const summary = await runCollection()
    expect(summary?.apps.find((app) => app.app === 'rps')).toEqual({
      app: 'rps',
      status: 'degraded',
      reason: 'oversize'
    })
  })

  it('a database write failure for one app leaves the other apps results intact', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    query.mockImplementation(async (sql: string, params?: unknown[]) => {
      if (
        String(sql).includes('INSERT INTO app_status') &&
        params?.[0] === 'rps'
      ) {
        throw new Error('write failed')
      }
      return { rows: [] }
    })

    const summary = await runCollection()
    expect(summary?.apps).toHaveLength(4)
    expect(errorSpy).toHaveBeenCalled()
    errorSpy.mockRestore()
  })

  it('runCollection returns null while a run is in progress', async () => {
    let release!: () => void
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })

    fetchMock.mockImplementation(async (url: string) => {
      await gate
      return new Response(JSON.stringify(makePayload(slugFromUrl(url))), {
        status: 200
      })
    })

    const first = runCollection()
    const second = await runCollection()
    expect(second).toBeNull()

    release()
    await expect(first).resolves.not.toBeNull()
  })

  it('the run lock is released after a failure so the next run proceeds', async () => {
    clearView.mockImplementationOnce(() => {
      throw new Error('cache failure')
    })

    await expect(runCollection()).rejects.toThrow('cache failure')
    await expect(runCollection()).resolves.not.toBeNull()
  })

  it('recordMilestones receives the payloads loaded from app_status and clearView is called after it', async () => {
    const rpsPayload = makePayload('rps')
    query.mockImplementation(async (sql: string) => {
      if (String(sql).includes('FROM app_status')) {
        return { rows: [{ app_slug: 'rps', payload: rpsPayload }] }
      }
      return { rows: [] }
    })

    await runCollection()

    expect(recordMilestones).toHaveBeenCalledWith({ rps: rpsPayload })
    expect(clearView).toHaveBeenCalledTimes(1)
    expect(recordMilestones.mock.invocationCallOrder[0]).toBeLessThan(
      clearView.mock.invocationCallOrder[0]
    )
  })
})
