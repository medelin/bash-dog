import { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { QuoteCard } from '@/components/QuoteCard'
import { Shuffle, RefreshCw } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Random Quote',
  description: 'Get a random funny AI quote',
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

async function getRandomQuote() {
  // Get count of approved quotes
  const count = await prisma.quotes.count({
    where: { status: 'APPROVED' }
  })

  if (count === 0) {
    return null
  }

  // Get random quote using skip
  const randomIndex = Math.floor(Math.random() * count)
  
  const quotes = await prisma.quotes.findMany({
    where: { status: 'APPROVED' },
    skip: randomIndex,
    take: 1,
    include: {
      quote_tags: {
        include: { tag: true }
      }
    }
  })

  return quotes[0] || null
}

export default async function RandomQuotePage() {
  const quote = await getRandomQuote()

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Shuffle className="w-6 h-6 text-[var(--primary)]" />
            <h1 className="text-2xl font-bold text-[var(--foreground)]">Random Quote</h1>
          </div>

          <Link
            href="/random"
            className="btn btn-secondary flex items-center gap-2"
            prefetch={false}
          >
            <RefreshCw className="w-4 h-4" />
            Another One
          </Link>
        </div>

        {quote ? (
          <QuoteCard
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
            showFull
          />
        ) : (
          <div className="text-center py-12 text-[var(--foreground-muted)]">
            <p>No quotes available yet. Be the first to submit one!</p>
            <Link href="/submit" className="btn btn-primary mt-4">
              Submit a Quote
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
