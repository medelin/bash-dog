import { prisma } from '@/lib/prisma'
import { getSupabaseSession } from '@/lib/supabase/auth'
import { redirect } from 'next/navigation'
import { UserList } from '@/components/admin/UserList'

export default async function AdminUsersPage() {
  const session = await getSupabaseSession()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/')
  }

  const users = await prisma.users.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          quotes: true,
          votes: true,
        },
      },
    },
  })

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-[var(--foreground)] mb-6">User Management</h1>
      <UserList users={users} />
    </div>
  )
}
