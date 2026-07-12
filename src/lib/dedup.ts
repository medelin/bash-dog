import { prisma } from '@/lib/prisma'
import { generateEmbedding } from '@/lib/embeddings'

// Cosine-similarity threshold above which two quotes are considered the same.
// 1.0 == identical. 0.92 catches re-phrasings without flagging merely-similar jokes.
const SIMILARITY_THRESHOLD = 0.92

export interface DuplicateMatch {
  existingId: string
  similarity: number // 0..1 (1 = exact)
  reason: 'exact' | 'semantic'
}

function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ')
}

/**
 * Detect whether `content` duplicates an existing quote.
 *
 * 1. Exact (normalized) match — always runs, zero cost, no OpenAI needed.
 * 2. Semantic match via pgvector — only when OPENAI_API_KEY is set AND some
 *    rows already have embeddings. Fails open (returns null) on any error.
 */
export async function findDuplicate(content: string): Promise<DuplicateMatch | null> {
  const normalized = normalize(content)

  // 1. Exact / normalized duplicate
  try {
    const exact = await prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "quotes"
      WHERE regexp_replace(lower(trim("content")), '\s+', ' ', 'g') = ${normalized}
        AND "status" <> 'REJECTED'
      LIMIT 1
    `
    if (exact[0]) {
      return { existingId: exact[0].id, similarity: 1, reason: 'exact' }
    }
  } catch (err) {
    console.error('dedup: exact check failed:', err)
  }

  // 2. Semantic duplicate (best effort)
  try {
    const embedding = await generateEmbedding(content)
    if (!embedding) return null
    const vectorString = `[${embedding.join(',')}]`
    const rows = await prisma.$queryRawUnsafe<{ id: string; similarity: number }[]>(
      `SELECT "id", 1 - (embedding <=> $1::vector) AS similarity
       FROM "quotes"
       WHERE embedding IS NOT NULL AND "status" <> 'REJECTED'
       ORDER BY embedding <=> $1::vector
       LIMIT 1`,
      vectorString
    )
    const top = rows[0]
    if (top && Number(top.similarity) >= SIMILARITY_THRESHOLD) {
      return { existingId: top.id, similarity: Number(top.similarity), reason: 'semantic' }
    }
  } catch (err) {
    console.error('dedup: semantic check failed (continuing):', err)
  }

  return null
}

/**
 * Persist the embedding for a freshly-created quote so future dedup/semantic
 * search can find it. Best effort — never throws.
 */
export async function storeEmbedding(quoteId: string, content: string): Promise<void> {
  try {
    const embedding = await generateEmbedding(content)
    if (!embedding) return
    const vectorString = `[${embedding.join(',')}]`
    await prisma.$executeRawUnsafe(
      `UPDATE "quotes" SET embedding = $1::vector WHERE id = $2`,
      vectorString,
      quoteId
    )
  } catch (err) {
    console.error('dedup: failed to store embedding:', err)
  }
}
