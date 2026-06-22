import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { User, Mail, Calendar, Quote, ThumbsUp, Settings, Shield } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/date'
import { QuoteCard, type QuoteData } from '@/components/QuoteCard'

export const dynamic = 'force-dynamic'

async function getUserStats(userId: string) {
  const [quotesCount, votesCount, moderationsCount] = await Promise.all([
    prisma.quotes.count({ where: { submittedBy: userId } }),
    prisma.votes.count({ where: { userId } }),
    prisma.moderations.count({ where: { moderatorId: userId } }),
  ])

  return { quotesCount, votesCount, moderationsCount }
}

async function getUserQuotes(userId: string) {
  const quotes = await prisma.quotes.findMany({
    where: { submittedBy: userId },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      quote_tags: { include: { tag: true } },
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

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect('/login?callbackUrl=/profile')
  }

  const [user, stats, quotes] = await Promise.all([
    prisma.users.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        createdAt: true,
      },
    }),
    getUserStats(session.user.id),
    getUserQuotes(session.user.id),
  ])

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-[var(--foreground)]">Your Profile</h1>
          <Link href="/settings" className="btn btn-secondary flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Settings
          </Link>
        </div>

        {/* Profile Card */}
        <div className="bg-[var(--background-secondary)] rounded-lg border border-[var(--border)] p-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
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
                <h2 className="text-2xl font-bold text-[var(--foreground)]">
                  {user.name || 'Anonymous User'}
                </h2>
                {user.role !== 'USER' && (
                  <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full
                    ${user.role === 'ADMIN' 
                      ? 'bg-[var(--error)]/20 text-[var(--error)]' 
                      : 'bg-[var(--warning)]/20 text-[var(--warning)]'
                    }`}>
                    <Shield className="w-3 h-3" />
                    {user.role}
                  </span>
                )}
              </div>
              <div className="space-y-1 text-sm text-[var(--foreground-muted)]">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {user.email}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Member for {formatDistanceToNow(user.createdAt)}
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-[var(--border)]">
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--primary)]">{stats.quotesCount}</div>
              <div className="text-sm text-[var(--foreground-muted)]">Quotes Submitted</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-[var(--success)]">{stats.votesCount}</div>
              <div className="text-sm text-[var(--foreground-muted)]">Votes Given</div>
            </div>
            {user.role !== 'USER' && (
              <div className="text-center">
                <div className="text-2xl font-bold text-[var(--warning)]">{stats.moderationsCount}</div>
                <div className="text-sm text-[var(--foreground-muted)]">Moderations</div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Link
            href="/submit"
            className="p-4 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)] 
                     hover:border-[var(--primary)] transition-colors flex items-center gap-3"
          >
            <Quote className="w-6 h-6 text-[var(--primary)]" />
            <div>
              <div className="font-medium text-[var(--foreground)]">Submit a Quote</div>
              <div className="text-sm text-[var(--foreground-muted)]">Share a funny AI moment</div>
            </div>
          </Link>
          <Link
            href={`/user/${user.id}`}
            className="p-4 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)] 
                     hover:border-[var(--primary)] transition-colors flex items-center gap-3"
          >
            <User className="w-6 h-6 text-[var(--primary)]" />
            <div>
              <div className="font-medium text-[var(--foreground)]">View Public Profile</div>
              <div className="text-sm text-[var(--foreground-muted)]">See how others see you</div>
            </div>
          </Link>
        </div>

        {/* Recent Quotes */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[var(--foreground)] flex items-center gap-2">
              <Quote className="w-5 h-5 text-[var(--primary)]" />
              Your Recent Quotes
            </h3>
            {stats.quotesCount > 5 && (
              <Link 
                href={`/user/${user.id}`}
                className="text-sm text-[var(--primary)] hover:underline"
              >
                View all
              </Link>
            )}
          </div>

          {quotes.length === 0 ? (
            <div className="text-center py-8 bg-[var(--background-secondary)] rounded-lg border border-[var(--border)]">
              <Quote className="w-12 h-12 text-[var(--foreground-subtle)] mx-auto mb-4" />
              <p className="text-[var(--foreground-muted)] mb-4">You haven't submitted any quotes yet.</p>
              <Link href="/submit" className="btn btn-primary">
                Submit Your First Quote
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {quotes.map((quote) => (
                <QuoteCard key={quote.id} quote={quote as QuoteData} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
