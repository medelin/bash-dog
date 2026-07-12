import { NextRequest } from 'next/server'
import { createHash } from 'crypto'

/**
 * Resolve the real client IP without trusting a spoofable X-Forwarded-For.
 *
 * X-Forwarded-For is a client-appendable, left-to-right list: the LEFTMOST
 * entries are attacker-controlled, the RIGHTMOST are appended by your own
 * trusted proxies (e.g. nginx with `$proxy_add_x_forwarded_for`). To get a
 * non-spoofable value we count `TRUSTED_PROXY_COUNT` hops in from the right.
 *
 * With the default of 1 trusted proxy (a single nginx in front), the real
 * client is the last entry — the address nginx actually saw connect.
 *
 * Set TRUSTED_PROXY_COUNT to the number of proxies between the public internet
 * and the app (e.g. 2 if behind Cloudflare -> nginx).
 */
export function getClientIp(request: NextRequest): string {
  const trustedProxies = Math.max(1, parseInt(process.env.TRUSTED_PROXY_COUNT || '1', 10) || 1)

  const xff = request.headers.get('x-forwarded-for')
  if (xff) {
    const parts = xff.split(',').map((p) => p.trim()).filter(Boolean)
    if (parts.length > 0) {
      // pick the entry `trustedProxies` hops from the right; clamp to first
      const idx = Math.max(0, parts.length - trustedProxies)
      const ip = parts[idx]
      if (ip) return ip
    }
  }

  // Fallbacks set by the immediate proxy (not client-controllable when proxied)
  const realIp = request.headers.get('x-real-ip')
  if (realIp) return realIp.trim()

  return 'unknown'
}

/**
 * Hash a client IP for anonymous, non-reversible storage (e.g. vote/submit
 * dedup). Requires NEXTAUTH_SECRET so the hash can't be brute-forced from
 * public source — never fall back to a hardcoded pepper.
 */
export function hashIp(ip: string): string {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) {
    throw new Error('NEXTAUTH_SECRET is required for IP hashing')
  }
  return createHash('sha256').update(ip + secret).digest('hex')
}
