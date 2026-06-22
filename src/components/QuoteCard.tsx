'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ThumbsUp, ThumbsDown, Share2, MessageSquare, Bot, Calendar, Hash, Loader2, Twitter, Facebook, Linkedin, MessageCircle, Send, Copy, Check } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/date'

const sourceColors: Record<string, string> = {
  CHATGPT: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  CLAUDE: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  GEMINI: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  GROK: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  GITHUB_COPILOT: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  CURSOR: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  OPENCODE: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  OLLAMA: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  OTHER: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
}

const sourceNames: Record<string, string> = {
  CHATGPT: 'ChatGPT',
  CLAUDE: 'Claude',
  GEMINI: 'Gemini',
  GROK: 'Grok',
  GITHUB_COPILOT: 'GitHub Copilot',
  CURSOR: 'Cursor',
  OPENCODE: 'OpenCode',
  ZED_AI: 'Zed AI',
  OLLAMA: 'Ollama',
  LM_STUDIO: 'LM Studio',
  PERPLEXITY: 'Perplexity',
  OTHER: 'Other',
}

export interface QuoteData {
  id: string
  content: string
  source: string
  sourceDetail?: string
  context?: string
  score: number
  upvotes: number
  downvotes: number
  createdAt: string
  tags?: string[]
  quote_tags?: { tag: { name: string; slug: string } }[]
}

interface QuoteCardProps {
  quote: QuoteData
  showFull?: boolean
}

interface VoteState {
  score: number
  upvotes: number
  downvotes: number
  userVote: 1 | -1 | null
}

export function QuoteCard({ quote, showFull = false }: QuoteCardProps) {
  const [voteState, setVoteState] = useState<VoteState>({
    score: quote.score,
    upvotes: quote.upvotes,
    downvotes: quote.downvotes,
    userVote: null
  })
  const [isVoting, setIsVoting] = useState(false)
  const [voteError, setVoteError] = useState<string | null>(null)

  useEffect(() => {
    const fetchVoteStatus = async () => {
      try {
        const response = await fetch(`/api/quotes/${quote.id}/vote`)
        if (response.ok) {
          const data = await response.json()
          setVoteState({
            score: data.score,
            upvotes: data.upvotes,
            downvotes: data.downvotes,
            userVote: data.userVote
          })
        }
      } catch {
        // Silently fail - user can still vote
      }
    }
    fetchVoteStatus()
  }, [quote.id])

  const handleVote = useCallback(async (value: 1 | -1) => {
    if (isVoting) return
    
    setIsVoting(true)
    setVoteError(null)

    const previousState = { ...voteState }
    
    if (voteState.userVote === value) {
      setVoteState(prev => ({
        ...prev,
        score: prev.score - value,
        upvotes: value === 1 ? prev.upvotes - 1 : prev.upvotes,
        downvotes: value === -1 ? prev.downvotes - 1 : prev.downvotes,
        userVote: null
      }))
    } else if (voteState.userVote !== null) {
      setVoteState(prev => ({
        ...prev,
        score: prev.score + (value * 2),
        upvotes: value === 1 ? prev.upvotes + 1 : prev.upvotes - 1,
        downvotes: value === -1 ? prev.downvotes + 1 : prev.downvotes - 1,
        userVote: value
      }))
    } else {
      setVoteState(prev => ({
        ...prev,
        score: prev.score + value,
        upvotes: value === 1 ? prev.upvotes + 1 : prev.upvotes,
        downvotes: value === -1 ? prev.downvotes + 1 : prev.downvotes,
        userVote: value
      }))
    }

    try {
      const response = await fetch(`/api/quotes/${quote.id}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Vote failed')
      }

      const data = await response.json()
      
      setVoteState({
        score: data.score,
        upvotes: data.upvotes,
        downvotes: data.downvotes,
        userVote: data.userVote
      })
    } catch (error) {
      setVoteState(previousState)
      setVoteError(error instanceof Error ? error.message : 'Vote failed')
      
      setTimeout(() => setVoteError(null), 3000)
    } finally {
      setIsVoting(false)
    }
  }, [quote.id, voteState, isVoting])

  const handleShare = async (platform?: string) => {
    const url = `${window.location.origin}/quote/${quote.id}`
    const text = `"${quote.content.substring(0, 150)}${quote.content.length > 150 ? '...' : ''}" - bash.dog`
    
    if (platform) {
      let shareUrl = ''
      switch (platform) {
        case 'twitter':
          shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
          break
        case 'facebook':
          shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
          break
        case 'linkedin':
          shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
          break
        case 'whatsapp':
          shareUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`
          break
        case 'telegram':
          shareUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
          break
      }
      if (shareUrl) {
        window.open(shareUrl, '_blank', 'width=600,height=400')
        // Track share
        try {
          await fetch('/api/shares', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quoteId: quote.id, platform: platform.toUpperCase() })
          })
        } catch {}
      }
    } else {
      // Native share or copy
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Funny AI Quote from bash.dog',
            text: quote.content.substring(0, 100) + '...',
            url,
          })
        } catch {
          // User cancelled or error
        }
      } else {
        await navigator.clipboard.writeText(url)
      }
    }
  }

  const sourceColor = sourceColors[quote.source] || sourceColors.OTHER
  const sourceName = sourceNames[quote.source] || quote.source

  return (
    <article className="quote-card group">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Link 
            href={`/quote/${quote.id}`}
            className="text-[var(--foreground-subtle)] hover:text-[var(--primary)] transition-colors"
          >
            <Hash className="w-4 h-4 inline" />
            <span className="text-sm font-mono">{quote.id.slice(0, 8)}</span>
          </Link>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full border ${sourceColor}`}>
            <Bot className="w-3 h-3" />
            {sourceName}
          </span>
          {quote.sourceDetail && (
            <span className="text-xs text-[var(--foreground-subtle)]">
              ({quote.sourceDetail})
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-[var(--foreground-subtle)]">
          <Calendar className="w-3 h-3" />
          {formatDistanceToNow(quote.createdAt)}
        </div>
      </div>

      {quote.context && (
        <div className="mb-2 text-sm text-[var(--foreground-muted)] italic border-l-2 border-[var(--border)] pl-3">
          {quote.context}
        </div>
      )}

      <Link href={`/quote/${quote.id}`} className="block">
        <div className="mb-4">
          <pre className="whitespace-pre-wrap font-mono text-sm text-[var(--foreground)] leading-relaxed">
            {showFull ? quote.content : (
              quote.content.length > 500 
                ? quote.content.substring(0, 500) + '...' 
                : quote.content
            )}
          </pre>
          {!showFull && quote.content.length > 500 && (
            <span className="text-sm text-[var(--primary)] hover:underline">
              Read more
            </span>
          )}
        </div>
      </Link>

      {quote.quote_tags && quote.quote_tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {quote.quote_tags.map((qt) => (
            <Link
              key={qt.tag.slug}
              href={`/tag/${qt.tag.slug}`}
              className="text-xs px-2 py-0.5 rounded-full bg-[var(--background-tertiary)] 
                         text-[var(--foreground-muted)] hover:text-[var(--primary)] 
                         transition-colors"
            >
              #{qt.tag.name}
            </Link>
          ))}
        </div>
      )}

      {voteError && (
        <div className="mb-2 text-xs text-[var(--error)] bg-[var(--error)]/10 px-2 py-1 rounded">
          {voteError}
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); handleVote(1); }}
            disabled={isVoting}
            className={`vote-btn vote-btn-up ${voteState.userVote === 1 ? 'active' : ''}`}
            aria-label="Vote up"
            title="Vote up"
          >
            {isVoting && voteState.userVote !== 1 ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ThumbsUp className="w-4 h-4" />
            )}
          </button>
          
          <div className="flex flex-col items-center min-w-[4rem]">
            <span className={`font-mono text-sm font-bold
              ${voteState.score > 0 ? 'text-[var(--vote-up)]' : ''}
              ${voteState.score < 0 ? 'text-[var(--vote-down)]' : ''}
              ${voteState.score === 0 ? 'text-[var(--foreground-subtle)]' : ''}
            `}>
              {voteState.score > 0 ? '+' : ''}{voteState.score}
            </span>
            <span className="text-[0.65rem] text-[var(--foreground-subtle)]">
              ({voteState.upvotes}/{voteState.downvotes})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/quote/${quote.id}#comments`}
            className="btn-ghost px-3 py-2 rounded-lg flex items-center gap-2 bg-[var(--background-tertiary)] hover:bg-[var(--border)]"
            aria-label="Comments"
          >
            <MessageSquare className="w-4 h-4" />
            <span className="text-sm">Comment</span>
          </Link>
          
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); handleShare('twitter'); }}
              className="p-1.5 rounded hover:bg-[var(--primary)]/20 transition-colors"
              title="Share on Twitter"
              aria-label="Share on Twitter"
            >
              <Twitter className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleShare('facebook'); }}
              className="p-1.5 rounded hover:bg-[var(--primary)]/20 transition-colors"
              title="Share on Facebook"
              aria-label="Share on Facebook"
            >
              <Facebook className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleShare('linkedin'); }}
              className="p-1.5 rounded hover:bg-[var(--primary)]/20 transition-colors"
              title="Share on LinkedIn"
              aria-label="Share on LinkedIn"
            >
              <Linkedin className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleShare('whatsapp'); }}
              className="p-1.5 rounded hover:bg-[var(--primary)]/20 transition-colors"
              title="Share on WhatsApp"
              aria-label="Share on WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleShare('telegram'); }}
              className="p-1.5 rounded hover:bg-[var(--primary)]/20 transition-colors"
              title="Share on Telegram"
              aria-label="Share on Telegram"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); handleVote(-1); }}
          disabled={isVoting}
          className={`vote-btn vote-btn-down ${voteState.userVote === -1 ? 'active' : ''}`}
          aria-label="Vote down"
          title="Vote down"
        >
          {isVoting && voteState.userVote !== -1 ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ThumbsDown className="w-4 h-4" />
          )}
        </button>
      </div>
    </article>
  )
}
