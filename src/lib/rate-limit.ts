import { NextRequest, NextResponse } from 'next/server'
import { v4 as uuidv4 } from 'uuid'
import { prisma } from '@/lib/prisma'
import { getClientIp } from '@/lib/client-ip'

// Re-export so existing imports (`import { getClientIp } from './rate-limit'`)
// keep working after the anti-spoof helper moved to client-ip.ts.
export { getClientIp }

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  limit: number
  resetAt: number // epoch ms
}

const DEFAULTS = {
  GET: { limit: 60, window: 60 * 1000 },
  POST: { limit: 30, window: 60 * 1000 },
  DEFAULT: { limit: 60, window: 60 * 1000 },
}

/**
 * Durable, multi-instance rate limiter backed by Postgres.
 *
 * Uses a single atomic INSERT ... ON CONFLICT so concurrent requests on any
 * number of serverless instances share one counter (the previous in-memory
 * Map was per-process and reset on every cold start).
 *
 * Fails OPEN: if the database is unreachable we allow the request rather than
 * take the whole API down.
 */
export async function checkRateLimit(
  bucket: string,
  identifier: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const resetAt = new Date(Date.now() + windowMs)
  try {
    const rows = await prisma.$queryRaw<{ count: number; resetAt: Date }[]>`
      INSERT INTO "rate_limits" ("id", "bucket", "identifier", "count", "resetAt")
      VALUES (${uuidv4()}, ${bucket}, ${identifier}, 1, ${resetAt})
      ON CONFLICT ("bucket", "identifier") DO UPDATE
      SET "count" = CASE WHEN "rate_limits"."resetAt" < NOW() THEN 1 ELSE "rate_limits"."count" + 1 END,
          "resetAt" = CASE WHEN "rate_limits"."resetAt" < NOW() THEN ${resetAt} ELSE "rate_limits"."resetAt" END
      RETURNING "count", "resetAt"
    `
    const row = rows[0]
    const count = Number(row?.count ?? 1)
    const reset = row?.resetAt ? new Date(row.resetAt).getTime() : resetAt.getTime()
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
      limit,
      resetAt: reset,
    }
  } catch (err) {
    console.error('rate-limit: DB error, failing open:', err)
    return { allowed: true, remaining: limit, limit, resetAt: resetAt.getTime() }
  }
}

/** Convenience wrapper that derives bucket/limit from the request method + IP. */
export async function rateLimit(request: NextRequest): Promise<Response | null> {
  const ip = getClientIp(request)
  const method = request.method.toUpperCase()
  const cfg = DEFAULTS[method as keyof typeof DEFAULTS] || DEFAULTS.DEFAULT
  const result = await checkRateLimit(`http:${method}`, ip, cfg.limit, cfg.window)

  if (!result.allowed) {
    const retryAfter = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000))
    return NextResponse.json(
      { error: 'Rate limit exceeded', retryAfter, limit: result.limit, remaining: 0 },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': String(result.limit),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
          'Retry-After': String(retryAfter),
        },
      }
    )
  }
  return null
}

export function withRateLimit(handler: (request: NextRequest) => Promise<NextResponse>) {
  return async (request: NextRequest) => {
    const limited = await rateLimit(request)
    if (limited) return limited
    return handler(request)
  }
}
