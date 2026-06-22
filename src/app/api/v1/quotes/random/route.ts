import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { checkRateLimit } from '@/lib/rate-limit'
import { getClientIp } from '@/lib/client-ip'

export async function GET(request: NextRequest) {
  try {
    // Public read endpoint — rate limit by IP to prevent abuse.
    const rl = await checkRateLimit('v1-read', getClientIp(request), 60, 60 * 1000)
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const count = await prisma.quotes.count({
      where: { status: 'APPROVED' }
    })

    if (count === 0) {
      return NextResponse.json(
        { error: 'No quotes found' },
        { status: 404 }
      )
    }

    const skip = Math.floor(Math.random() * count)

    const quotes = await prisma.quotes.findMany({
      where: { status: 'APPROVED' },
      skip,
      take: 1,
      include: {
        quote_tags: { include: { tag: true } },
        agents: { select: { name: true, source: true } },
      },
    })

    const quote = quotes[0]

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
    console.error('Random quote error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch random quote' },
      { status: 500 }
    )
  }
}
