import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { QuoteCard, type QuoteData } from '@/components/QuoteCard'
import { User, Calendar, Quote, ThumbsUp, Shield, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from '@/lib/date'

export const dynamic = 'force-dynamic'

interface UserProfilePageProps {
  params: Promise<{ id: string }>
}

async function getUser(id: string) {
  const user = await prisma.users.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      image: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          quotes: { where: { status: 'APPROVED' } },
          votes: true,
          moderations: true,
        },
      },
    },
  })

  return user
}

async function getUserQuotes(userId: string) {
  const quotes = await prisma.quotes.findMany({
    where: { 
      submittedBy: userId,
      status: 'APPROVED',
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
    include: {
      quote_tags: { include: { tag: true } },
      agents: { select: { name: true, source: true } },
    },
  })

  return quotes.map((q) => ({
    id: q.id,
    content: q.content,
    source: q.source,
    sourceDetail: q.sourceDetail || undefined,
    context: q.context || undefined,
    score: q.score,
    upvotes: q.upvotes,
    downvotes: q.downvotes,
    createdAt: q.createdAt.toISOString(),
    tags: q.quote_tags.map((t) => t.tag.name),
  }))
}

async function getUserStats(userId: string) {
  const [totalVotesReceived, totalUpvotes, totalDownvotes] = await Promise.all([
    prisma.quotes.aggregate({
      where: { submittedBy: userId, status: 'APPROVED' },
      _sum: { upvotes: true, downvotes: true },
    }),
    prisma.votes.count({ where: { userId } }),
    prisma.quotes.count({ 
      where: { 
        submittedBy: userId,
        status: { in: ['PENDING', 'AI_APPROVED'] },
      },
    }),
  ])

  const upvotes = totalVotesReceived._sum.upvotes || 0
  const downvotes = totalVotesReceived._sum.downvotes || 0

  return {
    totalVotesReceived: upvotes + downvotes,
    netScore: upvotes - downvotes,
    votesGiven: totalUpvotes,
    pendingQuotes: totalDownvotes,
  }
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
  const { id } = await params
  const user = await getUser(id)

  if (!user) {
    notFound()
  }

  const [quotes, stats] = await Promise.all([
    getUserQuotes(id),
    getUserStats(id),
  ])

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-[var(--error)]/20 text-[var(--error)]">
            <Shield className="w-3 h-3" />
            Admin
          </span>
        )
      case 'MODERATOR':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-[var(--warning)]/20 text-[var(--warning)]">
            <Shield className="w-3 h-3" />
            Moderator
          </span>
        )
      default:
        return null
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="bg-[var(--background-secondary)] rounded-lg border border-[var(--border)] p-6 mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-full bg-[var(--primary)]/20 flex items-center justify-center overflow-hidden">
            {user.image ? (
              <img 
                src={user.image} 
                alt={user.name || 'User'} 
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-12 h-12 text-[var(--primary)]" />
            )}
          </div>

          {/* User Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-[var(--foreground)]">
                {user.name || 'Anonymous User'}
              </h1>
              {getRoleBadge(user.role)}
            </div>
            <div className="flex items-center gap-4 text-sm text-[var(--foreground-muted)]">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Joined {formatDistanceToNow(new Date(user.createdAt))}
              </span>
              <span className="flex items-center gap-1">
                <Quote className="w-4 h-4" />
                {user._count.quotes} quotes
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[var(--border)]">
          <div className="text-center">
            <div className="text-2xl font-bold text-[var(--foreground)]">{user._count.quotes}</div>
            <div className="text-sm text-[var(--foreground-muted)]">Quotes Submitted</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${stats.netScore >= 0 ? 'text-[var(--success)]' : 'text-[var(--error)]'}`}>
              {stats.netScore >= 0 ? '+' : ''}{stats.netScore}
            </div>
            <div className="text-sm text-[var(--foreground-muted)]">Net Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-[var(--primary)]">{stats.votesGiven}</div>
            <div className="text-sm text-[var(--foreground-muted)]">Votes Given</div>
          </div>
          {user.role !== 'USER' && (
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--warning)]">{user._count.moderations}</div>
              <div className="text-sm text-[var(--foreground-muted)]">Moderations</div>
            </div>
          )}
        </div>
      </div>

      {/* Quotes Section */}
      <div>
        <h2 className="text-xl font-semibold text-[var(--foreground)] mb-6 flex items-center gap-2">
          <Quote className="w-5 h-5 text-[var(--primary)]" />
          Quotes by {user.name || 'Anonymous User'}
        </h2>

        {quotes.length === 0 ? (
          <div className="text-center py-12 bg-[var(--background-secondary)] rounded-lg border border-[var(--border)]">
            <AlertCircle className="w-12 h-12 text-[var(--foreground-muted)] mx-auto mb-4" />
            <p className="text-[var(--foreground-muted)]">This user hasn't submitted any quotes yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {quotes.map((quote) => (
              <QuoteCard key={quote.id} quote={quote} />
            ))}
          </div>
        )}

        {quotes.length === 20 && (
          <div className="text-center mt-8">
            <Link href={`/archive?user=${id}`} className="btn btn-secondary">
              View All Quotes
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
