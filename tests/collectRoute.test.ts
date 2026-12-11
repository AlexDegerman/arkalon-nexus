import { beforeEach, describe, expect, it, vi } from 'vitest'

const { runCollection, isValidInternalSecret } = vi.hoisted(() => ({
  runCollection: vi.fn(),
  isValidInternalSecret: vi.fn()
}))

vi.mock('@/lib/collector', () => ({ runCollection }))
vi.mock('@/lib/secret', () => ({ isValidInternalSecret }))

import { POST } from '@/app/api/internal/collect/route'

function makeRequest(secret?: string): Request {
  const headers = secret ? { 'x-internal-secret': secret } : undefined
  return new Request('http://localhost/api/internal/collect', {
    method: 'POST',
    headers
  })
}

describe('collectRoute', () => {
  beforeEach(() => {
    runCollection.mockReset()
    isValidInternalSecret.mockReset()
  })

  it('returns 503 when the secret check throws', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    isValidInternalSecret.mockImplementation(() => {
      throw new Error('Missing environment variable INTERNAL_SERVICE_SECRET')
    })

    const res = await POST(makeRequest('anything'))
    expect(res.status).toBe(503)
    errorSpy.mockRestore()
  })

  it('returns 401 for a missing or wrong secret', async () => {
    isValidInternalSecret.mockReturnValue(false)

    const res = await POST(makeRequest())
    expect(res.status).toBe(401)
  })

  it('returns 409 when runCollection returns null', async () => {
    isValidInternalSecret.mockReturnValue(true)
    runCollection.mockResolvedValue(null)

    const res = await POST(makeRequest('good'))
    expect(res.status).toBe(409)
  })

  it('returns 200 with the summary JSON', async () => {
    isValidInternalSecret.mockReturnValue(true)
    const summary = {
      apps: [{ app: 'rps', status: 'online', reason: null }]
    }
    runCollection.mockResolvedValue(summary)

    const res = await POST(makeRequest('good'))
    expect(res.status).toBe(200)
    await expect(res.json()).resolves.toEqual(summary)
  })

  it('returns 500 when runCollection throws', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    isValidInternalSecret.mockReturnValue(true)
    runCollection.mockRejectedValue(new Error('unexpected'))

    const res = await POST(makeRequest('good'))
    expect(res.status).toBe(500)
    errorSpy.mockRestore()
  })
})
