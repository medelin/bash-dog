import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { QuoteCard } from '@/components/QuoteCard'
import { Hash, ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Tags - bash.dog',
  description: 'Browse quotes by tags',
}

export async function generateStaticParams() {
  const tags = await prisma.tags.findMany({
    select: { slug: true },
  })
  return tags.map((tag) => ({ tag: tag.slug }))
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag: tagSlug } = await params
  
  const tag = await prisma.tags.findUnique({
    where: { slug: tagSlug },
    include: {
      quote_tags: {
        where: {
          quotes: { status: 'APPROVED' },
        },
        include: {
          quotes: {
            include: {
              users: true,
              agents: true,
              votes: true,
            },
          },
        },
        orderBy: { quotes: { createdAt: 'desc' } },
      },
    },
  })

  if (!tag) {
    notFound()
  }

  const quotes = tag.quote_tags.map(q => ({
    id: q.quotes.id,
    content: q.quotes.content,
    source: q.quotes.source,
    sourceDetail: q.quotes.sourceDetail || undefined,
    context: q.quotes.context || undefined,
    score: q.quotes.score,
    upvotes: q.quotes.upvotes,
    downvotes: q.quotes.downvotes,
    createdAt: q.quotes.createdAt.toISOString(),
    tags: [],
  }))

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all quotes
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <Hash className="w-8 h-8 text-[var(--primary)]" />
          <h1 className="text-4xl font-bold text-[var(--foreground)]">
            {tag.name}
          </h1>
        </div>
        
        <p className="text-[var(--foreground-muted)]">
          {quotes.length} quote{quotes.length !== 1 ? 's' : ''} with this tag
        </p>
      </div>

      {quotes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-[var(--foreground-muted)]">
            No quotes found with this tag.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {quotes.map((quote) => (
            <QuoteCard key={quote.id} quote={quote} />
          ))}
        </div>
      )}
    </div>
  )
}
