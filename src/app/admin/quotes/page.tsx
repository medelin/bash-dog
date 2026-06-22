import { prisma } from '@/lib/prisma'
import { AdminQuoteList } from '@/components/admin/QuoteList'
import { getSupabaseSession } from '@/lib/supabase/auth'
import { redirect } from 'next/navigation'

type QuoteStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

interface PageProps {
  searchParams: Promise<{
    status?: string
    page?: string
  }>
}

export default async function AdminQuotesPage({ searchParams }: PageProps) {
  const session = await getSupabaseSession()
  
  if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'MODERATOR')) {
    redirect('/login?callbackUrl=/admin/quotes')
  }

  const { status, page } = await searchParams
  const currentPage = parseInt(page || '1')
  const limit = 20
  const offset = (currentPage - 1) * limit

  const statusFilter = status?.toUpperCase() as QuoteStatus | undefined
  const validStatuses: QuoteStatus[] = ['PENDING', 'APPROVED', 'REJECTED']
  const filterStatus = statusFilter && validStatuses.includes(statusFilter) ? statusFilter : undefined

  const [quotes, total] = await Promise.all([
    prisma.quotes.findMany({
      where: filterStatus ? { status: filterStatus } : undefined,
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
      include: {
        quote_tags: { include: { tag: true } },
        agents: { select: { name: true, source: true } },
        users: { select: { name: true, email: true } },
        moderations: {
          include: {
            users: { select: { name: true } }
          },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    }),
    prisma.quotes.count({
      where: filterStatus ? { status: filterStatus } : undefined,
    }),
  ])

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-[var(--foreground)] mb-6">Quotes Management</h1>
      <AdminQuoteList
        quotes={quotes}
        total={total}
        currentPage={currentPage}
        limit={limit}
        currentStatus={filterStatus}
      />
    </div>
  )
}
