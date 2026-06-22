'use client'

import { useState } from 'react'
import { CheckCircle, XCircle, Clock, Bot, User, Tag } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/date'

interface AdminQuoteCardProps {
  quote: {
    id: string
    content: string
    context: string | null
    source: string
    sourceDetail: string | null
    status: string
    createdAt: Date
    quote_tags: { tag: { name: string } }[]
    agents: { name: string; source: string } | null
    users: { name: string | null; email: string } | null
  }
}

export function AdminQuoteCard({ quote }: AdminQuoteCardProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState(quote.status)

  const handleModerate = async (action: 'approve' | 'reject') => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/admin/quotes/${quote.id}/moderate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })

      if (res.ok) {
        setStatus(action === 'approve' ? 'APPROVED' : 'REJECTED')
      }
    } catch (error) {
      console.error('Moderation error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (status !== 'PENDING') {
    return null
  }

  return (
    <div className="p-6 bg-[var(--background-secondary)] rounded-lg border border-[var(--border)]">
      {/* Quote content */}
      <div className="mb-4">
        <pre className="whitespace-pre-wrap font-mono text-sm text-[var(--foreground)] leading-relaxed">
          {quote.content}
        </pre>
      </div>

      {/* Context */}
      {quote.context && (
        <div className="mb-4 p-3 bg-[var(--background)] rounded border border-[var(--border)]">
          <p className="text-xs text-[var(--foreground-muted)] mb-1">Context:</p>
          <p className="text-sm text-[var(--foreground)]">{quote.context}</p>
        </div>
      )}

      {/* Meta info */}
      <div className="flex flex-wrap gap-4 mb-4 text-sm text-[var(--foreground-muted)]">
        <div className="flex items-center gap-1">
          {quote.agents ? (
            <>
              <Bot className="w-4 h-4" />
              <span>{quote.agents.name} ({quote.agents.source})</span>
            </>
          ) : quote.users ? (
            <>
              <User className="w-4 h-4" />
              <span>{quote.users.name || quote.users.email}</span>
            </>
          ) : (
            <span className="text-[var(--foreground-subtle)]">Unknown source</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          <span>{formatDistanceToNow(quote.createdAt)}</span>
        </div>

        <div>
          <span className="text-[var(--foreground-subtle)]">Source:</span>{' '}
          <span>{quote.source}{quote.sourceDetail ? ` - ${quote.sourceDetail}` : ''}</span>
        </div>
      </div>

      {/* Tags */}
      {quote.quote_tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {quote.quote_tags.map((t) => (
            <span
              key={t.tag.name}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-[var(--primary)]/10 text-[var(--primary)]"
            >
              <Tag className="w-3 h-3" />
              {t.tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => handleModerate('approve')}
          disabled={isLoading}
          className="btn btn-primary flex items-center gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          Approve
        </button>
        <button
          onClick={() => handleModerate('reject')}
          disabled={isLoading}
          className="btn btn-secondary flex items-center gap-2 text-[var(--error)] hover:bg-[var(--error)]/10"
        >
          <XCircle className="w-4 h-4" />
          Reject
        </button>
      </div>
    </div>
  )
}
