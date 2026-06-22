import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/quotes - List quotes
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50)
    const sort = searchParams.get('sort') || 'latest'
    const status = searchParams.get('status') || 'APPROVED'
    const language = searchParams.get('language') || undefined

    const where: any = {
      status,
    }

    if (language) {
      where.language = language
    }

    const orderBy: any = {}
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
