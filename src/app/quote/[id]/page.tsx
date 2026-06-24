import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { safeJsonLd } from '@/lib/jsonld'
import { QuoteCard } from '@/components/QuoteCard'
import { ShareButtons } from '@/components/ShareButtons'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface PageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params

  const quote = await prisma.quotes.findUnique({
    where: { id },
  })

  if (!quote) {
    return {
      title: 'Quote not found - bash.dog',
    }
  }

  return {
    title: `Quote #${id.slice(0, 8)} - bash.dog`,
    description: quote.content.substring(0, 160),
  }
}

export default async function QuotePage({ params }: PageProps) {
  const { id } = await params

  const quote = await prisma.quotes.findUnique({
    where: { id },
    include: {
      quote_tags: {
        include: { tag: true }
      }
    }
  })

  if (!quote) {
    notFound()
  }

  // Structured data so search engines and AI answer engines can cite the quote.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Quotation',
    '@id': `https://bash.dog/quote/${quote.id}`,
    text: quote.content,
    spokenByCharacter: quote.source,
    creator: { '@type': 'SoftwareApplication', name: quote.source },
    dateCreated: quote.createdAt.toISOString(),
    url: `https://bash.dog/quote/${quote.id}`,
    keywords: quote.quote_tags.map((t) => t.tag.name).join(', '),
    interactionStatistic: {
      '@type': 'InteractionCounter',
      interactionType: 'https://schema.org/LikeAction',
      userInteractionCount: quote.upvotes,
    },
    isPartOf: { '@type': 'WebSite', name: 'bash.dog', url: 'https://bash.dog' },
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to quotes
      </Link>

      {/* Quote card */}
      <div className="max-w-3xl mx-auto">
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

        {/* Share section */}
        <div className="mt-6 p-4 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)]">
          <h3 className="text-sm font-semibold text-[var(--foreground)] mb-3">Share this quote</h3>
          <ShareButtons quoteId={quote.id} quoteContent={quote.content} />
        </div>

        {/* Permalink */}
        <div className="mt-4 text-center text-sm text-[var(--foreground-subtle)]">
          Permalink: <code>{`https://bash.dog/quote/${id}`}</code>
        </div>
      </div>
    </div>
  )
}
