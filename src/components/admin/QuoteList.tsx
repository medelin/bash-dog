'use client'

import Link from 'next/link'
import { CheckCircle, XCircle, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/date'

interface Quote {
  id: string
  content: string
  status: string
  createdAt: Date
  score: number
  upvotes: number
  downvotes: number
  quote_tags: { tag: { name: string } }[]
  agents: { name: string; source: string } | null
  users: { name: string | null; email: string } | null
  moderations: {
    users: { name: string | null } | null
    action: string
    createdAt: Date
  }[]
}

interface AdminQuoteListProps {
  quotes: Quote[]
  total: number
  currentPage: number
  limit: number
  currentStatus?: string
}

const statusStyles = {
  PENDING: 'bg-[var(--warning)]/10 text-[var(--warning)]',
  APPROVED: 'bg-[var(--success)]/10 text-[var(--success)]',
  REJECTED: 'bg-[var(--error)]/10 text-[var(--error)]',
}

const statusIcons = {
  PENDING: Clock,
  APPROVED: CheckCircle,
  REJECTED: XCircle,
}

export function AdminQuoteList({
  quotes,
  total,
  currentPage,
  limit,
  currentStatus,
}: AdminQuoteListProps) {
  const totalPages = Math.ceil(total / limit)

  return (
    <div>
      {/* Status filters */}
      <div className="flex gap-2 mb-6">
        <Link
          href="/admin/quotes"
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            !currentStatus
              ? 'bg-[var(--primary)] text-white'
              : 'bg-[var(--background-secondary)] text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
          }`}
        >
          All
        </Link>
        {(['PENDING', 'APPROVED', 'REJECTED'] as const).map((status) => {
          const Icon = statusIcons[status]
          return (
            <Link
              key={status}
              href={`/admin/quotes?status=${status}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                currentStatus === status
                  ? 'bg-[var(--primary)] text-white'
                  : 'bg-[var(--background-secondary)] text-[var(--foreground-muted)] hover:text-[var(--foreground)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </Link>
          )
        })}
      </div>

      {/* Quotes table */}
      <div className="bg-[var(--background-secondary)] rounded-lg border border-[var(--border)] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
                Quote
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
                Source
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
                Score
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
                Created
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {quotes.map((quote) => {
              const StatusIcon = statusIcons[quote.status as keyof typeof statusIcons]
              return (
                <tr key={quote.id} className="hover:bg-[var(--background)]/50 transition-colors">
                  <td className="px-4 py-4">
                    <div className="max-w-md">
                      <pre className="whitespace-pre-wrap font-mono text-xs text-[var(--foreground)] line-clamp-2">
                        {quote.content}
                      </pre>
                      {quote.quote_tags.length > 0 && (
                        <div className="flex gap-1 mt-2">
                          {quote.quote_tags.slice(0, 3).map((t) => (
                            <span
                              key={t.tag.name}
                              className="px-2 py-0.5 text-xs rounded bg-[var(--primary)]/10 text-[var(--primary)]"
                            >
                              {t.tag.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-[var(--foreground-muted)]">
                    {quote.agents ? (
                      <div>
                        <div className="font-medium text-[var(--foreground)]">{quote.agents.name}</div>
                        <div className="text-xs">{quote.agents.source}</div>
                      </div>
                    ) : quote.users ? (
                      <div>
                        <div className="font-medium text-[var(--foreground)]">{quote.users.name}</div>
                        <div className="text-xs">{quote.users.email}</div>
                      </div>
                    ) : (
                      <span className="text-[var(--foreground-subtle)]">Unknown</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                        statusStyles[quote.status as keyof typeof statusStyles]
                      }`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {quote.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm">
                    <div className="text-[var(--foreground)]">{quote.score}</div>
                    <div className="text-xs text-[var(--foreground-subtle)]">
                      +{quote.upvotes} / -{quote.downvotes}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-sm text-[var(--foreground-muted)]">
                    {formatDistanceToNow(quote.createdAt)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Link
                      href={`/quote/${quote.id}`}
                      className="text-sm text-[var(--primary)] hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {quotes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-[var(--foreground-muted)]">No quotes found</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-[var(--foreground-muted)]">
            Showing {((currentPage - 1) * limit) + 1} to {Math.min(currentPage * limit, total)} of {total} quotes
          </p>
          <div className="flex gap-2">
            {currentPage > 1 && (
              <Link
                href={`/admin/quotes?${currentStatus ? `status=${currentStatus}&` : ''}page=${currentPage - 1}`}
                className="btn btn-secondary flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Link>
            )}
            {currentPage < totalPages && (
              <Link
                href={`/admin/quotes?${currentStatus ? `status=${currentStatus}&` : ''}page=${currentPage + 1}`}
                className="btn btn-secondary flex items-center gap-1"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
