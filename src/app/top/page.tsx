import { prisma } from '@/lib/prisma'
import { QuoteCard } from '@/components/QuoteCard'
import { TrendingUp, TrendingDown, Shuffle } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function TopQuotesPage() {
  const quotes = await prisma.quotes.findMany({
    where: { status: 'APPROVED' },
    orderBy: { score: 'desc' },
    take: 50,
    include: {
      quote_tags: {
        include: { tag: true }
      }
    }
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6 text-[var(--success)]" />
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Top Quotes</h1>
        </div>
        
        <p className="text-[var(--foreground-muted)] mb-8">
          The best of the best - highest rated quotes
        </p>

        <div className="space-y-4">
          {quotes.map((quote) => (
            <QuoteCard
              key={quote.id}
              quote={{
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
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
