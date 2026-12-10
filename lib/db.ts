import 'server-only'
import { Pool } from 'pg'
import { getDatabaseSsl, getDatabaseUrl } from '@/lib/env'

const SEARCH_PATH_PATTERN = /^[a-z0-9_]+(,[a-z0-9_]+)*$/i

// Shared across route and page bundles so Next.js never builds a second pool
const globalForPg = globalThis as unknown as { __nexusPool?: Pool }

function readSearchPath(connectionString: string): string | null {
  try {
    const value = new URL(connectionString).searchParams.get('search_path')
    return value && SEARCH_PATH_PATTERN.test(value) ? value : null
  } catch {
    return null
  }
}

function createPool(): Pool {
  const connectionString = getDatabaseUrl()
  const pool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    ssl: getDatabaseSsl() ? { rejectUnauthorized: false } : false
  })

  pool.on('error', (error) => {
    console.error('[db] idle client error', error.message)
  })

  const searchPath = readSearchPath(connectionString)
  if (searchPath) {
    pool.on('connect', (client) => {
      client
        .query(
          `
          SET search_path TO ${searchPath}
          `
        )
        .catch((error: Error) => {
          console.error('[db] search_path failed', error.message)
        })
    })
  }

  return pool
}

export function getPool(): Pool {
  if (!globalForPg.__nexusPool) {
    globalForPg.__nexusPool = createPool()
  }
  return globalForPg.__nexusPool
}
