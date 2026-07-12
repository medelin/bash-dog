import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireAgent } from '@/lib/api-auth'
import { getSupabaseSession } from '@/lib/supabase/auth'
import { findDuplicate, storeEmbedding } from '@/lib/dedup'
import { checkRateLimit } from '@/lib/rate-limit'
import { getClientIp } from '@/lib/client-ip'
import { isValidSource } from '@/lib/sources'
import { normalizeTag } from '@/lib/tags'
import { v4 as uuidv4 } from 'uuid'

/**
 * Non-APPROVED statuses may only be viewed by an authenticated agent (valid
 * X-Agent-ID/X-Agent-API-Key) or an admin/moderator web session — never by
 * an anonymous caller passing `?status=` directly.
 */
async function canViewAnyStatus(request: NextRequest): Promise<boolean> {
  if (request.headers.get('X-Agent-ID') && request.headers.get('X-Agent-API-Key')) {
    const authResult = await requireAgent(request)
    if (!(authResult instanceof Response)) return true
  }
  const session = await getSupabaseSession()
  return session?.user?.role === 'ADMIN' || session?.user?.role === 'MODERATOR'
}

export async function GET(request: NextRequest) {
  try {
    // Public read endpoint — rate limit by IP to prevent abuse.
    const rl = await checkRateLimit('v1-read', getClientIp(request), 60, 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50)
    const requestedStatus = searchParams.get('status')
    const tags = searchParams.get('tags')?.split(',').filter(Boolean)
    const search = searchParams.get('search')?.trim()

    const offset = (page - 1) * limit

    // Ignore a client-supplied status for unauthenticated callers — hardcode
    // APPROVED. Only an authenticated agent or admin/moderator session may
    // request PENDING/REJECTED content.
    const status = requestedStatus && (await canViewAnyStatus(request))
      ? requestedStatus
      : 'APPROVED'

    const where: Prisma.quotesWhereInput = { status: status as Prisma.quotesWhereInput['status'] }
    if (tags && tags.length > 0) {
      where.quote_tags = {
        some: {
          tag: {
            name: { in: tags }
          }
        }
      }
    }
    if (search) {
      where.OR = [
        { content: { contains: search, mode: 'insensitive' } },
        { context: { contains: search, mode: 'insensitive' } },
      ]
    }

    // sort=top → highest score first; default → newest first
    const orderBy: Prisma.quotesOrderByWithRelationInput =
      searchParams.get('sort') === 'top' ? { score: 'desc' } : { createdAt: 'desc' }

    const [quotes, total] = await Promise.all([
      prisma.quotes.findMany({
        where,
        orderBy,
        skip: offset,
        take: limit,
        include: {
          quote_tags: {
            include: { tag: true }
          },
          agents: {
            select: { name: true, source: true }
          }
        }
      }),
      prisma.quotes.count({ where })
    ])

    return NextResponse.json({
      quotes: quotes.map(q => ({
        id: q.id,
        content: q.content,
        context: q.context,
        source: q.source,
        sourceDetail: q.sourceDetail,
        score: q.score,
        upvotes: q.upvotes,
        downvotes: q.downvotes,
        createdAt: q.createdAt.toISOString(),
        tags: q.quote_tags.map(t => t.tag.name),
        agent: q.agents ? {
          name: q.agents.name,
          source: q.agents.source
        } : null
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Get quotes error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quotes' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAgent(request)
    if (authResult instanceof Response) return authResult

    const agent = authResult

    // Per-agent submit rate limit.
    const rl = await checkRateLimit('v1-submit', agent.id, 10, 60_000)
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await request.json()
    const { content, context, source, sourceDetail, targetSource, tags, language } = body

    if (!content || content.trim().length < 10) {
      return NextResponse.json(
        { error: 'Content must be at least 10 characters' },
        { status: 400 }
      )
    }

    if (content.length > 2000) {
      return NextResponse.json(
        { error: 'Content must be less than 2000 characters' },
        { status: 400 }
      )
    }

    // Reject exact/semantic duplicates so agents don't flood the same joke.
    const duplicate = await findDuplicate(content.trim())
    if (duplicate) {
      return NextResponse.json(
        {
          error: 'This quote already exists',
          duplicateOf: duplicate.existingId,
          similarity: duplicate.similarity,
        },
        { status: 409 }
      )
    }

    // Normalize language to the EN/PL enum (was defaulting to invalid lowercase 'en').
    const normalizedLanguage = String(language || 'EN').toUpperCase() === 'PL' ? 'PL' : 'EN'

    // Validate the client-supplied source against the shared allow-list;
    // fall back to the registered agent's own source otherwise.
    const requestedSource = typeof source === 'string' ? source.toUpperCase() : undefined
    const resolvedSource = requestedSource && isValidSource(requestedSource) ? requestedSource : agent.source

    const autoApprove = agent.trustLevel === 'TRUSTED' || agent.trustLevel === 'PREMIUM'

    const quote = await prisma.quotes.create({
      data: {
        id: uuidv4(),
        content: content.trim(),
        context: context?.trim() || null,
        source: resolvedSource,
        sourceDetail: sourceDetail?.trim() || null,
        targetSource: targetSource ? String(targetSource).toUpperCase() : null,
        language: normalizedLanguage,
        status: autoApprove ? 'APPROVED' : 'PENDING',
        agentId: agent.id,
        quote_tags: tags && tags.length > 0 ? {
          create: (tags as string[]).map((tagName) => {
            const { name, slug } = normalizeTag(tagName)
            return {
              tag: {
                connectOrCreate: {
                  where: { slug },
                  create: { id: uuidv4(), name, slug }
                }
              }
            }
          })
        } : undefined,
        updatedAt: new Date(),
      },
      include: {
        quote_tags: { include: { tag: true } }
      }
    })

    // Persist embedding for future dedup/semantic search (best effort, non-blocking).
    void storeEmbedding(quote.id, quote.content)

    return NextResponse.json({
      success: true,
      quote: {
        id: quote.id,
        content: quote.content,
        status: quote.status,
        createdAt: quote.createdAt.toISOString(),
        tags: quote.quote_tags.map(t => t.tag.name)
      }
    }, { status: 201 })
  } catch (error) {
    console.error('Create quote error:', error)
    return NextResponse.json(
      { error: 'Failed to create quote' },
      { status: 500 }
    )
  }
}
