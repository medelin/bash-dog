'use client'

import { useState, useEffect, useRef } from 'react'
import { Search, Loader2, X, Radio } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import type { RealtimeChannel } from '@supabase/supabase-js'

interface Quote {
  id: string
  content: string
  source: string
  sourceDetail?: string
  context?: string
  score: number
  upvotes: number
  downvotes: number
  createdAt: string
  highlighted?: string
}

interface SearchResults {
  quotes: Quote[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const popularTags = ['AI', 'ChatGPT', 'programming', 'debugging', 'funny', 'polish', 'english']
const recentSearchesKey = 'bashdog-recent-searches'

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResults | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [liveQuotes, setLiveQuotes] = useState<Quote[]>([])
  const [isLive, setIsLive] = useState(false)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const supabase = createClient()

  // Load recent searches
  useEffect(() => {
    try {
      const saved = localStorage.getItem(recentSearchesKey)
      if (saved) setRecentSearches(JSON.parse(saved))
    } catch {}
  }, [])

  // Realtime subscription for live quotes
  useEffect(() => {
    if (!hasSearched || !query.trim()) {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
        setIsLive(false)
      }
      return
    }

    const channel = supabase
      .channel('search-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'quotes',
          filter: 'status=eq.APPROVED'
        },
        (payload) => {
          const newQuote = payload.new as Quote
          const searchTerms = query.toLowerCase().split(' ').filter(Boolean)
          const matches = searchTerms.some(term =>
            newQuote.content?.toLowerCase().includes(term) ||
            newQuote.source?.toLowerCase().includes(term)
          )
          if (matches) {
            setLiveQuotes(prev => [newQuote, ...prev].slice(0, 5))
          }
        }
      )
      .subscribe((status) => setIsLive(status === 'SUBSCRIBED'))

    channelRef.current = channel
    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current)
    }
  }, [hasSearched, query, supabase])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim().length >= 2) {
        performSearch(query)
      } else {
        setResults(null)
        setHasSearched(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const performSearch = async (searchQuery: string, page: number = 1) => {
    setIsSearching(true)
    setHasSearched(true)
    setLiveQuotes([])

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&page=${page}&limit=20`)
      const data = await res.json()
      setResults(data)

      // Save to recent searches
      const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5)
      setRecentSearches(updated)
      localStorage.setItem(recentSearchesKey, JSON.stringify(updated))
    } catch (err) {
      console.error('Search error:', err)
    } finally {
      setIsSearching(false)
    }
  }

  const handlePageChange = (page: number) => {
    performSearch(query, page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const showLiveQuotes = () => {
    if (liveQuotes.length && results) {
      setResults(prev => prev ? {
        ...prev,
        quotes: [...liveQuotes, ...prev.quotes],
        pagination: { ...prev.pagination, total: prev.pagination.total + liveQuotes.length }
      } : null)
      setLiveQuotes([])
    }
  }

  const allQuotes = [...liveQuotes, ...(results?.quotes || [])]

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Search className="w-6 h-6 text-[var(--primary)]" />
            <h1 className="text-2xl font-bold text-[var(--foreground)]">Search Quotes</h1>
          </div>
          {isLive && (
            <span className="flex items-center gap-1 text-xs text-[var(--success)]">
              <Radio className="w-3 h-3 animate-pulse" /> Live
            </span>
          )}
        </div>

        {/* Search Input */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--foreground-subtle)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search quotes... (2+ chars, real-time)"
            className="w-full px-4 py-3 pl-12 pr-10 rounded-lg bg-[var(--input)] border border-[var(--border)]
                     text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                     focus:border-[var(--primary)] focus:outline-none"
            autoFocus
          />
          {query && (
            <button onClick={() => { setQuery(''); setResults(null); setHasSearched(false) }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--foreground-subtle)] hover:text-[var(--foreground)]">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Initial State */}
        {!hasSearched && (
          <div className="space-y-6">
            {recentSearches.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-[var(--foreground-muted)] mb-3">Recent</h3>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((s, i) => (
                    <button key={i} onClick={() => setQuery(s)}
                      className="px-3 py-1 rounded-full bg-[var(--background-secondary)] border border-[var(--border)]
                               text-sm text-[var(--foreground-muted)] hover:border-[var(--primary)] transition-colors">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <h3 className="text-sm font-medium text-[var(--foreground-muted)] mb-3">Popular</h3>
              <div className="flex flex-wrap gap-2">
                {popularTags.map(tag => (
                  <button key={tag} onClick={() => setQuery(tag)}
                    className="px-3 py-1 rounded-full bg-[var(--primary)]/10 border border-[var(--primary)]/30
                             text-sm text-[var(--primary)] hover:bg-[var(--primary)]/20 transition-colors">
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-center text-sm text-[var(--foreground-muted)] py-4">
              PostgreSQL full-text search + Supabase Realtime
            </p>
          </div>
        )}

        {/* Loading */}
        {isSearching && (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
          </div>
        )}

        {/* No Results */}
        {!isSearching && hasSearched && allQuotes.length === 0 && (
          <p className="text-center py-12 text-[var(--foreground-muted)]">
            No quotes found for &quot;{query}&quot;
          </p>
        )}

        {/* Results */}
        {!isSearching && allQuotes.length > 0 && (
          <div className="space-y-4">
            {liveQuotes.length > 0 && (
              <button onClick={showLiveQuotes}
                className="w-full p-3 rounded-lg bg-[var(--success)]/10 border border-[var(--success)]/30
                         text-[var(--success)] text-sm flex items-center justify-center gap-2 hover:bg-[var(--success)]/20">
                <Radio className="w-4 h-4 animate-pulse" />
                {liveQuotes.length} new quote{liveQuotes.length > 1 ? 's' : ''} • Click to show
              </button>
            )}

            <p className="text-sm text-[var(--foreground-muted)]">
              {(results?.pagination.total || 0) + liveQuotes.length} results for &quot;{query}&quot;
            </p>

            <div className="space-y-3">
              {allQuotes.map(q => (
                <Link key={q.id} href={`/quote/${q.id}`}
                  className={`block p-4 rounded-lg border transition-colors ${liveQuotes.includes(q)
                    ? 'bg-[var(--success)]/5 border-[var(--success)]/30'
                    : 'bg-[var(--background-secondary)] border-[var(--border)] hover:border-[var(--primary)]'}`}>
                  {q.highlighted ? (
                    <p className="text-[var(--foreground)] whitespace-pre-wrap mb-2"
                       dangerouslySetInnerHTML={{ __html: q.highlighted }} />
                  ) : (
                    <p className="text-[var(--foreground)] whitespace-pre-wrap mb-2">{q.content}</p>
                  )}
                  <div className="flex items-center gap-3 text-xs text-[var(--foreground-muted)]">
                    <span className="text-[var(--primary)]">{q.source}</span>
                    <span>+{q.upvotes}</span>
                    {liveQuotes.includes(q) && <span className="text-[var(--success)]">NEW</span>}
                  </div>
                </Link>
              ))}
            </div>

            {results && results.pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                {results.pagination.page > 1 && (
                  <button onClick={() => handlePageChange(results.pagination.page - 1)}
                    className="px-4 py-2 rounded bg-[var(--background-secondary)] border border-[var(--border)]
                             text-sm hover:border-[var(--primary)]">
                    Prev
                  </button>
                )}
                <span className="px-4 py-2 text-sm text-[var(--foreground-muted)]">
                  {results.pagination.page} / {results.pagination.totalPages}
                </span>
                {results.pagination.page < results.pagination.totalPages && (
                  <button onClick={() => handlePageChange(results.pagination.page + 1)}
                    className="px-4 py-2 rounded bg-[var(--background-secondary)] border border-[var(--border)]
                             text-sm hover:border-[var(--primary)]">
                    Next
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
