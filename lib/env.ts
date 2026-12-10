import 'server-only'
import { APPS, type AppSlug } from '@/constants/apps'

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable ${name}`)
  return value
}

export function getDatabaseUrl(): string {
  return requireEnv('DATABASE_URL')
}

export function getDatabaseSsl(): boolean {
  return process.env.DATABASE_SSL !== 'false'
}

export function getInternalSecret(): string {
  return requireEnv('INTERNAL_SERVICE_SECRET')
}

export function getAppInternalUrl(slug: AppSlug): string {
  const override = process.env[`NEXUS_URL_${slug.toUpperCase()}`]
  return override ? override : APPS[slug].internalUrl
}
