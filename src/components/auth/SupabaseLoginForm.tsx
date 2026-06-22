'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Mail, Lock, Loader2, Github, Chrome, Facebook, Hash } from 'lucide-react'

type OAuthProvider = 'github' | 'google' | 'facebook' | 'slack_oidc'

export function SupabaseLoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [magicLinkLoading, setMagicLinkLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null)
  
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  const supabase = createClient()

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      // Wait a moment for cookies to be set, then redirect
      setTimeout(() => {
        router.push(callbackUrl)
        router.refresh()
      }, 500)
    }
  }

  const handleMagicLink = async () => {
    if (!email) {
      setError('Please enter your email address')
      return
    }

    setMagicLinkLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${callbackUrl}`,
      },
    })

    if (error) {
      setError(error.message)
    } else {
      setMessage('Check your email for the magic link!')
    }
    
    setMagicLinkLoading(false)
  }

  const handleOAuthLogin = async (provider: OAuthProvider) => {
    setOauthLoading(provider)
    setError(null)

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${callbackUrl}`,
      },
    })

    if (error) {
      setError(error.message)
      setOauthLoading(null)
    }
  }

  const oauthProviders: { provider: OAuthProvider; icon: React.ReactNode; label: string; color: string }[] = [
    { provider: 'google', icon: <Chrome className="w-5 h-5" />, label: 'Google', color: 'hover:bg-red-500/10' },
    { provider: 'github', icon: <Github className="w-5 h-5" />, label: 'GitHub', color: 'hover:bg-gray-500/10' },
    { provider: 'facebook', icon: <Facebook className="w-5 h-5" />, label: 'Facebook', color: 'hover:bg-blue-600/10' },
    { provider: 'slack_oidc', icon: <Hash className="w-5 h-5" />, label: 'Slack', color: 'hover:bg-purple-500/10' },
  ]

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/30 text-[var(--error)] text-sm">
          {error}
        </div>
      )}

      {message && (
        <div className="p-3 rounded-lg bg-[var(--success)]/10 border border-[var(--success)]/30 text-[var(--success)] text-sm">
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {oauthProviders.map(({ provider, icon, label, color }) => (
          <button
            key={provider}
            onClick={() => handleOAuthLogin(provider)}
            disabled={oauthLoading !== null}
            className={`w-full btn btn-secondary flex items-center justify-center gap-2 ${color} disabled:opacity-50`}
          >
            {oauthLoading === provider ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              icon
            )}
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[var(--border)]"></div>
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="px-2 bg-[var(--background-secondary)] text-[var(--foreground-muted)]">
            Or continue with email
          </span>
        </div>
      </div>

      <form onSubmit={handleEmailLogin} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[var(--foreground)] mb-1">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--foreground-subtle)]" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] text-[var(--foreground)] placeholder-[var(--foreground-subtle)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-[var(--foreground)] mb-1">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--foreground-subtle)]" />
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] text-[var(--foreground)] placeholder-[var(--foreground-subtle)] focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full btn btn-primary flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </button>

        <button
          type="button"
          onClick={handleMagicLink}
          disabled={magicLinkLoading}
          className="w-full btn btn-ghost text-sm"
        >
          {magicLinkLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin inline mr-2" />
              Sending magic link...
            </>
          ) : (
            'Send magic link instead'
          )}
        </button>
      </form>

      <div className="text-center text-sm text-[var(--foreground-muted)]">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="text-[var(--primary)] hover:underline">
          Sign up
        </Link>
      </div>
    </div>
  )
}
