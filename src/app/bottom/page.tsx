import { prisma } from '@/lib/prisma'
import { QuoteCard } from '@/components/QuoteCard'
import { TrendingDown } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function BottomQuotesPage() {
  const quotes = await prisma.quotes.findMany({
    where: { status: 'APPROVED' },
    orderBy: { score: 'asc' },
    take: 20,
    include: {
      quote_tags: {
        include: { tag: true }
      }
    }
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-6">
        <TrendingDown className="w-6 h-6 text-[var(--vote-down)]" />
        <h1 className="text-2xl font-bold text-[var(--foreground)]">Worst Quotes</h1>
        <p className="text-sm text-[var(--foreground-muted)]">
          The worst rated quotes (that even AI can fail hilariously)
      </p>
    </div>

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
  )
}
