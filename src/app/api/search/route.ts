import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const offset = (page - 1) * limit

  if (!q) {
    return NextResponse.json(
      { error: 'Query parameter q is required' },
      { status: 400 }
    )
  }

  try {
    // Use PostgreSQL full-text search
    const quotes = await prisma.$queryRaw`
      SELECT 
        q.id, q.content, q.source, q."sourceDetail", q.context, 
        q.language, q.status, q.upvotes, q.downvotes, q.score,
        q."createdAt", q."publishedAt",
        ts_headline('english', q.content, websearch_to_tsquery('english', ${q}), 
          'StartSel=<mark>, StopSel=</mark>, MaxWords=50, MinWords=20') as highlighted
      FROM quotes q
      WHERE q.status = 'APPROVED'
        AND to_tsvector('english', q.content) @@ websearch_to_tsquery('english', ${q})
      ORDER BY ts_rank(to_tsvector('english', q.content), websearch_to_tsquery('english', ${q})) DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `

    // Get total count
    const countResult = await prisma.$queryRaw<[{ count: bigint }]>`
      SELECT COUNT(*) as count
      FROM quotes
      WHERE status = 'APPROVED'
        AND to_tsvector('english', content) @@ websearch_to_tsquery('english', ${q})
    `
    const total = Number(countResult[0].count)

    return NextResponse.json({
      quotes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Search failed' },
      { status: 500 }
    )
  }
}
