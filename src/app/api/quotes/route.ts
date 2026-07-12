import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getSupabaseSession } from '@/lib/supabase/auth'

// GET /api/quotes - List quotes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50)
    const sort = searchParams.get('sort') || 'latest'
    const requestedStatus = searchParams.get('status')
    const language = searchParams.get('language') || undefined

    // Ignore a client-supplied status for unauthenticated callers — hardcode
    // APPROVED. Only an admin/moderator session may request PENDING/REJECTED.
    let status: string = 'APPROVED'
    if (requestedStatus) {
      const session = await getSupabaseSession()
      if (session?.user?.role === 'ADMIN' || session?.user?.role === 'MODERATOR') {
        status = requestedStatus
      }
    }

    const where: Prisma.quotesWhereInput = {
      status: status as Prisma.quotesWhereInput['status'],
    }

    if (language) {
      where.language = language as Prisma.quotesWhereInput['language']
    }

    const orderBy: Prisma.quotesOrderByWithRelationInput = {}
    switch (sort) {
      case 'top':
        orderBy.score = 'desc'
        break
      case 'bottom':
        orderBy.score = 'asc'
        break
      case 'latest':
      default:
        orderBy.createdAt = 'desc'
    }

    const [quotes, total] = await Promise.all([
      prisma.quotes.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          quote_tags: {
            include: { tag: true }
          }
        }
      }),
      prisma.quotes.count({ where }),
    ])

    const formattedQuotes = quotes.map(quote => ({
      id: quote.id,
      content: quote.content,
      source: quote.source,
      sourceDetail: quote.sourceDetail || undefined,
      context: quote.context || undefined,
      score: quote.score,
      upvotes: quote.upvotes,
      downvotes: quote.downvotes,
      createdAt: quote.createdAt.toISOString(),
      tags: quote.quote_tags.map(t => t.tag.name),
    }))

    return NextResponse.json({
      quotes: formattedQuotes,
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
