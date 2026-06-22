'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { User, LogIn, LogOut, Shield, Settings, Loader2 } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

export function AuthButton() {
  const router = useRouter()
  const [user, setUser] = useState<{ email: string; name?: string; role?: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    // Get initial session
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

    // Listen for auth changes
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

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSignOut = async () => {
    setLoggingOut(true)
    await supabase.auth.signOut()
    setUser(null)
    setDropdownOpen(false)
    router.push('/')
    router.refresh()
  }

  if (loading) {
    return <div className="w-8 h-8 rounded-full bg-[var(--background-tertiary)] animate-pulse" />
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="hidden sm:flex items-center gap-2 px-3 py-2 text-sm font-medium
                 text-[var(--foreground-muted)] hover:text-[var(--foreground)]
                 hover:bg-[var(--background-tertiary)] rounded-lg transition-colors"
      >
        <LogIn className="w-4 h-4" />
        <span>Login</span>
      </Link>
    )
  }

  const isAdmin = user.role === 'ADMIN' || user.role === 'MODERATOR'

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--background-tertiary)] transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-[var(--primary)]/20 flex items-center justify-center">
          <User className="w-4 h-4 text-[var(--primary)]" />
        </div>
        <span className="hidden sm:block text-sm font-medium text-[var(--foreground)]">
          {user.name?.split(' ')[0] || 'User'}
        </span>
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-lg bg-[var(--background-secondary)] 
                      border border-[var(--border)] shadow-lg py-1 z-50 animate-slide-up">
          <div className="px-3 py-2 border-b border-[var(--border)]">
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
            onClick={() => setDropdownOpen(false)}
          >
            <User className="w-4 h-4" />
            Profile
          </Link>

          <Link
            href="/settings"
            className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--foreground-muted)]
                     hover:text-[var(--foreground)] hover:bg-[var(--background-tertiary)] transition-colors"
            onClick={() => setDropdownOpen(false)}
          >
            <Settings className="w-4 h-4" />
            Settings
          </Link>

          {isAdmin && (
            <Link
              href="/admin"
              className="flex items-center gap-2 px-3 py-2 text-sm text-[var(--foreground-muted)]
                       hover:text-[var(--foreground)] hover:bg-[var(--background-tertiary)] transition-colors"
              onClick={() => setDropdownOpen(false)}
            >
              <Shield className="w-4 h-4" />
              Admin Panel
            </Link>
          )}

          <button
            onClick={handleSignOut}
            disabled={loggingOut}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--error)]
                     hover:bg-[var(--error)]/10 transition-colors disabled:opacity-50"
          >
            {loggingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4" />
            )}
            Sign Out
          </button>
        </div>
      )}
    </div>
  )
}
