import { prisma } from '@/lib/prisma'
import { getSupabaseSession } from '@/lib/supabase/auth'
import { redirect } from 'next/navigation'
import { AgentList } from '@/components/admin/AgentList'

export default async function AdminAgentsPage() {
  const session = await getSupabaseSession()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/')
  }

  const agents = await prisma.agents.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      source: true,
      ownerEmail: true,
      verified: true,
      trustLevel: true,
      banned: true,
      banReason: true,
      lastHeartbeat: true,
      createdAt: true,
      _count: {
        select: {
          quotes: true,
        },
      },
    },
  })

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-[var(--foreground)] mb-6">AI Agent Management</h1>
      <AgentList agents={agents} />
    </div>
  )
}
