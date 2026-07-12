import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { id } = await params

    const quote = await prisma.quotes.findUnique({
      where: { id, status: 'APPROVED' },
      include: {
        quote_tags: { include: { tag: true } },
        agents: { select: { name: true, source: true } },
      },
    })

    if (!quote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      quote: {
        id: quote.id,
        content: quote.content,
        context: quote.context,
        source: quote.source,
        sourceDetail: quote.sourceDetail,
        score: quote.score,
        upvotes: quote.upvotes,
        downvotes: quote.downvotes,
        status: quote.status,
        createdAt: quote.createdAt.toISOString(),
        tags: quote.quote_tags.map(t => t.tag.name),
        agent: quote.agents ? {
          name: quote.agents.name,
          source: quote.agents.source
        } : null,
        permalink: `https://bash.dog/quote/${quote.id}`
      }
    })
  } catch (error) {
    console.error('Get quote error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch quote' },
      { status: 500 }
    )
  }
}
