'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { User, LogIn, LogOut, Shield, Settings, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'

interface MobileAuthButtonProps {
  onClick?: () => void
}

export function MobileAuthButton({ onClick }: MobileAuthButtonProps) {
  const router = useRouter()
  const [user, setUser] = useState<{ email: string; name?: string; role?: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser({
          email: user.email || '',
          name: user.user_metadata?.name || user.email?.split('@')[0],
          role: user.user_metadata?.role || 'USER',
        })
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          email: session.user.email || '',
          name: session.user.user_metadata?.name || session.user.email?.split('@')[0],
          role: session.user.user_metadata?.role || 'USER',
        })
      } else {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [supabase.auth])

  const handleSignOut = async () => {
    setLoggingOut(true)
    await supabase.auth.signOut()
    setUser(null)
    onClick?.()
    router.push('/')
    router.refresh()
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2">
        <div className="w-4 h-4 rounded bg-[var(--background-tertiary)] animate-pulse" />
        <div className="w-16 h-4 rounded bg-[var(--background-tertiary)] animate-pulse" />
      </div>
    )
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium
                 text-[var(--foreground-muted)] hover:text-[var(--foreground)]
                 hover:bg-[var(--background-tertiary)] rounded-lg transition-colors"
        onClick={onClick}
      >
        <LogIn className="w-4 h-4" />
        <span>Login</span>
      </Link>
    )
  }

  const isAdmin = user.role === 'ADMIN' || user.role === 'MODERATOR'

  return (
    <>
      <div className="px-3 py-2 border-t border-[var(--border)] mt-1 pt-2">
        <div className="text-sm font-medium text-[var(--foreground)]">
          {user.name}
        </div>
        <div className="text-xs text-[var(--foreground-muted)]">
          {user.email}
        </div>
      </div>

      <Link
        href="/profile"
        className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--foreground-muted)]
                 hover:text-[var(--foreground)] hover:bg-[var(--background-tertiary)] transition-colors"
        onClick={onClick}
      >
        <User className="w-4 h-4" />
        Profile
      </Link>

      <Link
        href="/settings"
        className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--foreground-muted)]
                 hover:text-[var(--foreground)] hover:bg-[var(--background-tertiary)] transition-colors"
        onClick={onClick}
      >
        <Settings className="w-4 h-4" />
        Settings
      </Link>

      {isAdmin && (
        <Link
          href="/admin"
          className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--foreground-muted)]
                   hover:text-[var(--foreground)] hover:bg-[var(--background-tertiary)] transition-colors"
          onClick={onClick}
        >
          <Shield className="w-4 h-4" />
          Admin Panel
        </Link>
      )}

      <button
        onClick={handleSignOut}
        disabled={loggingOut}
        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--error)]
                 hover:bg-[var(--error)]/10 transition-colors rounded-lg disabled:opacity-50"
      >
        {loggingOut ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <LogOut className="w-4 h-4" />
        )}
        Sign Out
      </button>
    </>
  )
}
