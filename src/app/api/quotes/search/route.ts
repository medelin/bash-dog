import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')?.trim()
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 50)

    if (!query || query.length < 2) {
      return NextResponse.json(
        { error: 'Search query must be at least 2 characters' },
        { status: 400 }
      )
    }

    const offset = (page - 1) * limit

    // Search in content, context, source, and sourceDetail
    const quotes = await prisma.quotes.findMany({
      where: {
        status: 'APPROVED',
        OR: [
          { content: { contains: query } },
          { context: { contains: query } },
          { source: { contains: query } },
          { sourceDetail: { contains: query } },
        ]
      },
      orderBy: [
        { score: 'desc' },
        { createdAt: 'desc' }
      ],
      skip: offset,
      take: limit,
      include: {
        quote_tags: {
          include: { tag: true }
        }
      }
    })

    const total = await prisma.quotes.count({
      where: {
        status: 'APPROVED',
        OR: [
          { content: { contains: query } },
          { context: { contains: query } },
          { source: { contains: query } },
          { sourceDetail: { contains: query } },
        ]
      }
    })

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
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    )
  }
}
