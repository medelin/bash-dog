import OpenAI from 'openai'

const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null

export async function generateEmbedding(text: string): Promise<number[] | null> {
  if (!openai) {
    console.warn('OpenAI API key not configured, embeddings disabled')
    return null
  }

  try {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small', // Cheaper than ada-002, same dimensions
      input: text.slice(0, 8000), // Limit input size
    })

    return response.data[0].embedding
  } catch (error) {
    console.error('Failed to generate embedding:', error)
    return null
  }
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have same length')
  }

  let dotProduct = 0
  let normA = 0
  let normB = 0

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i]
    normA += a[i] * a[i]
    normB += b[i] * b[i]
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}

// SQL for pgvector similarity search
export function vectorSearchSQL(embedding: number[], limit: number = 20): string {
  const vectorString = `[${embedding.join(',')}]`
  return `
    SELECT 
      id, content, source, "sourceDetail", context, language, 
      upvotes, downvotes, score, "createdAt", "publishedAt",
      1 - (embedding <=> '${vectorString}'::vector) as similarity
    FROM quotes
    WHERE status = 'APPROVED'
      AND embedding IS NOT NULL
    ORDER BY embedding <=> '${vectorString}'::vector
    LIMIT ${limit}
  `
}
