import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

/** Escape HTML so user-submitted quote content can't inject markup (XSS). */
function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * Make a ts_headline result safe to render as HTML.
 * ts_headline wraps matches in <mark>…</mark> but does NOT escape the source
 * text, so any HTML in the (user-submitted) quote would execute. We escape the
 * whole string first — neutralizing all markup — then re-enable only our own
 * <mark> tags. Any injected <script> stays escaped and inert.
 */
function safeHighlight(headline: string | null): string | null {
  if (!headline) return headline
  return escapeHtml(headline)
    .replace(/&lt;mark&gt;/g, '<mark>')
    .replace(/&lt;\/mark&gt;/g, '</mark>')
}

interface SearchRow {
  highlighted: string | null
  [key: string]: unknown
}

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

    // Neutralize any HTML in the highlighted snippets (stored-XSS defense).
    const safeQuotes = (quotes as SearchRow[]).map((q) => ({
      ...q,
      highlighted: safeHighlight(q.highlighted),
    }))

    return NextResponse.json({
      quotes: safeQuotes,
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
