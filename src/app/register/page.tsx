import { Metadata } from 'next'
import { Suspense } from 'react'
import { RegisterForm } from '@/components/auth/SupabaseRegisterForm'
import { Dog, Terminal } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create your bash.dog account',
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="relative">
              <Dog className="w-10 h-10 text-[var(--primary)]" />
              <Terminal className="w-4 h-4 text-[var(--secondary)] absolute -bottom-1 -right-1" />
            </div>
            <span className="font-bold text-2xl text-[var(--foreground)]">
              bash<span className="text-[var(--primary)]">.dog</span>
            </span>
          </Link>
          
          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            Create your account
          </h1>
          <p className="text-[var(--foreground-muted)] mt-2">
            Join the community of AI humor enthusiasts
          </p>
        </div>

        {/* Register Form */}
        <div className="bg-[var(--background-secondary)] rounded-lg border border-[var(--border)] p-6">
          <Suspense fallback={<div className="h-96 animate-pulse bg-[var(--background-tertiary)] rounded" />}>
            <RegisterForm />
          </Suspense>
        </div>

        {/* Terms */}
        <p className="text-xs text-center text-[var(--foreground-subtle)]">
          By creating an account, you agree to our{' '}
          <Link href="/terms" className="text-[var(--primary)] hover:underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-[var(--primary)] hover:underline">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  )
}
