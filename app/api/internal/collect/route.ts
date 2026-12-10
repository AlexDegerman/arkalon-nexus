import { NextResponse } from 'next/server'
import { runCollection } from '@/lib/collector'
import { isValidInternalSecret } from '@/lib/secret'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request: Request) {
  let authorized: boolean
  try {
    authorized = isValidInternalSecret(request.headers.get('x-internal-secret'))
  } catch (error) {
    console.error(
      '[collect] secret not configured',
      error instanceof Error ? error.message : 'unknown error'
    )
    return NextResponse.json({ error: 'Not configured' }, { status: 503 })
  }

  if (!authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const summary = await runCollection()
    if (!summary) {
      return NextResponse.json({ error: 'Collection running' }, { status: 409 })
    }
    return NextResponse.json(summary, { status: 200 })
  } catch (error) {
    console.error(
      '[collect] run failed',
      error instanceof Error ? error.message : 'unknown error'
    )
    return NextResponse.json({ error: 'Collection failed' }, { status: 500 })
  }
}
