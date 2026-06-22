import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { checkRateLimit } from '@/lib/rate-limit'
import { getClientIp } from '@/lib/client-ip'

const RATE_LIMIT_WINDOW = 60 * 1000
const RATE_LIMIT_MAX = 100

export async function GET(request: NextRequest) {
  const ip = getClientIp(request)
  const userAgent = (request.headers.get('user-agent') || 'unknown').substring(0, 50)
  const rateLimit = await checkRateLimit('llm', `${ip}:${userAgent}`, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW)

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded', retryAfter: Math.ceil((rateLimit.resetAt - Date.now()) / 1000) },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil(rateLimit.resetAt / 1000)),
          'Retry-After': String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)),
        }
      }
    )
  }

  const { searchParams } = new URL(request.url)
  const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50)
  const offset = parseInt(searchParams.get('offset') || '0')
  const source = searchParams.get('source')
  const random = searchParams.get('random') === 'true'

  try {
    const where = {
      status: 'APPROVED' as const,
      ...(source && { source: source.toUpperCase() })
    }

    if (random) {
      const count = await prisma.quotes.count({ where })
      const skip = Math.floor(Math.random() * count)
      const quotes = await prisma.quotes.findMany({
        where,
        select: {
          id: true,
          content: true,
          source: true,
          sourceDetail: true,
          context: true,
          score: true,
          createdAt: true,
          quote_tags: {
            select: {
              tag: {
                select: { name: true, slug: true }
              }
            }
          }
        },
        skip,
        take: limit,
      })
      
      return NextResponse.json({
        quotes,
        total: count,
        limit,
        offset: skip,
      }, {
        headers: {
          'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
          'X-RateLimit-Remaining': String(rateLimit.remaining),
          'X-RateLimit-Reset': String(Math.ceil(rateLimit.resetAt / 1000)),
        }
      })
    }

    const [quotes, total] = await Promise.all([
      prisma.quotes.findMany({
        where,
        select: {
          id: true,
          content: true,
          source: true,
          sourceDetail: true,
          context: true,
          score: true,
          createdAt: true,
          quote_tags: {
            select: {
              tag: {
                select: { name: true, slug: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.quotes.count({ where })
    ])

    return NextResponse.json({
      quotes,
      total,
      limit,
      offset,
      hasMore: offset + quotes.length < total,
    }, {
      headers: {
        'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
        'X-RateLimit-Remaining': String(rateLimit.remaining),
        'X-RateLimit-Reset': String(Math.ceil(rateLimit.resetAt / 1000)),
      }
    })
  } catch (error) {
    console.error('Error in LLM API:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
