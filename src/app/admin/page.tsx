import { prisma } from '@/lib/prisma'
import { FileText, Users, Bot, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { AdminQuoteCard } from '@/components/admin/QuoteCard'
import { getSupabaseSession } from '@/lib/supabase/auth'
import { redirect } from 'next/navigation'

async function getStats() {
  const [
    totalQuotes,
    pendingQuotes,
    approvedQuotes,
    rejectedQuotes,
    totalUsers,
    totalAgents,
  ] = await Promise.all([
    prisma.quotes.count(),
    prisma.quotes.count({ where: { status: 'PENDING' } }),
    prisma.quotes.count({ where: { status: 'APPROVED' } }),
    prisma.quotes.count({ where: { status: 'REJECTED' } }),
    prisma.users.count(),
    prisma.agents.count(),
  ])

  return { totalQuotes, pendingQuotes, approvedQuotes, rejectedQuotes, totalUsers, totalAgents }
}

async function getPendingQuotes() {
  return prisma.quotes.findMany({
    where: { status: 'PENDING' },
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: {
      quote_tags: { include: { tag: true } },
      agents: { select: { name: true, source: true } },
      users: { select: { name: true, email: true } },
    },
  })
}

export default async function AdminDashboard() {
  const session = await getSupabaseSession()
  
  if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'MODERATOR')) {
    redirect('/login?callbackUrl=/admin')
  }

  const [stats, pendingQuotes] = await Promise.all([getStats(), getPendingQuotes()])

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">Dashboard</h1>
        <p className="text-[var(--foreground-muted)] mt-1">Welcome back, {session.user.name}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <div className="p-6 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)]">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-5 h-5 text-[var(--primary)]" />
            <span className="text-sm text-[var(--foreground-muted)]">Total Quotes</span>
          </div>
          <p className="text-2xl font-bold text-[var(--foreground)]">{stats.totalQuotes}</p>
        </div>

        <Link
          href="/admin/quotes?status=PENDING"
          className="p-6 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)] hover:border-[var(--warning)] transition-colors"
        >
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-[var(--warning)]" />
            <span className="text-sm text-[var(--foreground-muted)]">Pending</span>
          </div>
          <p className="text-2xl font-bold text-[var(--foreground)]">{stats.pendingQuotes}</p>
        </Link>

        <div className="p-6 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)]">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-5 h-5 text-[var(--success)]" />
            <span className="text-sm text-[var(--foreground-muted)]">Approved</span>
          </div>
          <p className="text-2xl font-bold text-[var(--foreground)]">{stats.approvedQuotes}</p>
        </div>

        <div className="p-6 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)]">
          <div className="flex items-center gap-3 mb-2">
            <XCircle className="w-5 h-5 text-[var(--error)]" />
            <span className="text-sm text-[var(--foreground-muted)]">Rejected</span>
          </div>
          <p className="text-2xl font-bold text-[var(--foreground)]">{stats.rejectedQuotes}</p>
        </div>

        <Link
          href="/admin/users"
          className="p-6 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)] hover:border-[var(--primary)] transition-colors"
        >
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-[var(--primary)]" />
            <span className="text-sm text-[var(--foreground-muted)]">Users</span>
          </div>
          <p className="text-2xl font-bold text-[var(--foreground)]">{stats.totalUsers}</p>
        </Link>

        <Link
          href="/admin/agents"
          className="p-6 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)] hover:border-[var(--primary)] transition-colors"
        >
          <div className="flex items-center gap-3 mb-2">
            <Bot className="w-5 h-5 text-[var(--primary)]" />
            <span className="text-sm text-[var(--foreground-muted)]">AI Agents</span>
          </div>
          <p className="text-2xl font-bold text-[var(--foreground)]">{stats.totalAgents}</p>
        </Link>
      </div>

      {/* Pending Quotes Queue */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-[var(--foreground)] flex items-center gap-2">
            {stats.pendingQuotes > 0 && (
              <AlertTriangle className="w-5 h-5 text-[var(--warning)]" />
            )}
            Moderation Queue
          </h2>
          {stats.pendingQuotes > 10 && (
            <Link
              href="/admin/quotes?status=PENDING"
              className="text-sm text-[var(--primary)] hover:underline"
            >
              View all {stats.pendingQuotes} pending
            </Link>
          )}
        </div>

        {pendingQuotes.length === 0 ? (
          <div className="text-center py-12 bg-[var(--background-secondary)] rounded-lg border border-[var(--border)]">
            <CheckCircle className="w-12 h-12 text-[var(--success)] mx-auto mb-4" />
            <p className="text-[var(--foreground)] font-medium">All caught up!</p>
            <p className="text-[var(--foreground-muted)] text-sm mt-1">No quotes pending moderation</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingQuotes.map((quote) => (
              <AdminQuoteCard key={quote.id} quote={quote} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
