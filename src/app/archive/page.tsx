import { Metadata } from 'next'
import { prisma } from '@/lib/prisma'
import { QuoteCard } from '@/components/QuoteCard'
import { Archive, Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Archive',
  description: 'Browse all quotes by date',
}

const QUOTES_PER_PAGE = 20

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const params = await searchParams
  const currentPage = parseInt(params.page || '1')
  const offset = (currentPage - 1) * QUOTES_PER_PAGE

  const [quotes, totalCount] = await Promise.all([
    prisma.quotes.findMany({
      where: { status: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: QUOTES_PER_PAGE,
      include: {
        quote_tags: {
          include: { tag: true }
        }
      }
    }),
    prisma.quotes.count({
      where: { status: 'APPROVED' }
    })
  ])

  const totalPages = Math.ceil(totalCount / QUOTES_PER_PAGE)

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Archive className="w-6 h-6 text-[var(--primary)]" />
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Quote Archive</h1>
          <p className="text-sm text-[var(--foreground-muted)]">
            {totalCount.toLocaleString()} quotes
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            {currentPage > 1 && (
              <Link
                href={`/archive?page=${currentPage - 1}`}
                className="btn btn-secondary"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Link>
            )}

            <div className="flex items-center gap-2 px-4">
              <span className="text-sm text-[var(--foreground-muted)]">
                Page {currentPage} of {totalPages}
              </span>
            </div>

            {currentPage < totalPages && (
              <Link
                href={`/archive?page=${currentPage + 1}`}
                className="btn btn-secondary"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
