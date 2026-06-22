import { NextRequest, NextResponse } from 'next/server'
import { generateEmbedding } from '@/lib/embeddings'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')
  const limit = parseInt(searchParams.get('limit') || '20')
  const threshold = parseFloat(searchParams.get('threshold') || '0.7')

  if (!q) {
    return NextResponse.json(
      { error: 'Query parameter q is required' },
      { status: 400 }
    )
  }

  try {
    // Generate embedding for the query
    const queryEmbedding = await generateEmbedding(q)
    
    if (!queryEmbedding) {
      // Fallback to full-text search if embeddings unavailable
      return NextResponse.redirect(
        new URL(`/api/search?q=${encodeURIComponent(q)}&limit=${limit}`, request.url)
      )
    }

    // Perform vector similarity search using pgvector
    const quotes = await prisma.$queryRaw`
      SELECT 
        id, content, source, "sourceDetail", context, 
        language, upvotes, downvotes, score,
        "createdAt", "publishedAt",
        1 - (embedding <=> ${`[${queryEmbedding.join(',')}]`}::vector) as similarity
      FROM quotes
      WHERE status = 'APPROVED'
        AND embedding IS NOT NULL
        AND 1 - (embedding <=> ${`[${queryEmbedding.join(',')}]`}::vector) > ${threshold}
      ORDER BY embedding <=> ${`[${queryEmbedding.join(',')}]`}::vector
      LIMIT ${limit}
    `

    return NextResponse.json({
      quotes,
      query: q,
      type: 'semantic',
      threshold,
    })
  } catch (error) {
    console.error('Semantic search error:', error)
    
    // Fallback to regular search
    return NextResponse.redirect(
      new URL(`/api/search?q=${encodeURIComponent(q)}&limit=${limit}`, request.url)
    )
  }
}
