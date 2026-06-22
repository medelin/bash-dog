import { Metadata } from 'next'
import Link from 'next/link'
import { LayoutDashboard, FileText, Users, Bot, Settings, LogOut, Home } from 'lucide-react'
import { getSupabaseSession } from '@/lib/supabase/auth'
import { redirect } from 'next/navigation'
import { AdminLogoutButton } from './logout-button'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin Panel - bash.dog',
  description: 'Administrative interface for bash.dog',
}

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/quotes', label: 'Quotes', icon: FileText },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/agents', label: 'AI Agents', icon: Bot },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSupabaseSession()
  
  if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'MODERATOR')) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-[var(--background)] flex">
      <aside className="w-64 bg-[var(--background-secondary)] border-r border-[var(--border)] flex flex-col">
        <div className="p-6 border-b border-[var(--border)]">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-[var(--primary)] hover:opacity-80 transition-opacity">
            bash.dog
          </Link>
          <p className="text-xs text-[var(--foreground-subtle)] mt-1">Admin Panel</p>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--foreground-muted)] 
                           hover:bg-[var(--background)] hover:text-[var(--foreground)] 
                           transition-colors"
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          
          <div className="mt-6 pt-4 border-t border-[var(--border)]">
            <Link
              href="/"
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-[var(--foreground-muted)] 
                       hover:bg-[var(--background)] hover:text-[var(--foreground)] 
                       transition-colors"
            >
              <Home className="w-5 h-5" />
              Back to Site
            </Link>
          </div>
        </nav>

        <div className="p-4 border-t border-[var(--border)]">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-sm font-bold">
              {session.user.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--foreground)] truncate">
                {session.user.name}
              </p>
              <p className="text-xs text-[var(--foreground-subtle)]">
                {session.user.role}
              </p>
            </div>
          </div>
          <AdminLogoutButton />
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
