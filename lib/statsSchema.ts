import { z } from 'zod'
import { APP_SLUGS } from '@/constants/apps'

const decimalString = z
  .string()
  .regex(/^\d+(\.\d+)?$/)
  .max(1200)
const nullableCount = z.number().int().nonnegative().nullable()
const keyName = z.string().regex(/^[a-z0-9_]+$/)

export const statsPayloadSchema = z.strictObject({
  schemaVersion: z.literal(1),
  app: z.enum(APP_SLUGS),
  generatedAt: z.iso.datetime(),
  players: z.strictObject({
    total: z.number().int().nonnegative(),
    active24h: nullableCount,
    active7d: nullableCount,
    new24h: nullableCount,
    new7d: nullableCount
  }),
  playtime: z
    .strictObject({
      activeSeconds: z.string().regex(/^\d+$/),
      trackedSince: z.iso.date()
    })
    .nullable(),
  metrics: z.record(keyName, decimalString),
  distributions: z.record(
    keyName,
    z.record(z.string().max(32), z.number().int().nonnegative())
  )
})
