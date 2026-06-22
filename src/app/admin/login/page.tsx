import { Metadata } from 'next'
import { Suspense } from 'react'
import AdminLoginClient from './client'

export const metadata: Metadata = {
  title: 'Admin Login - bash.dog',
  description: 'Sign in to access admin panel',
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-[var(--background)]">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[var(--foreground)]">
            Admin Panel Login
          </h1>
          <p className="text-[var(--foreground-muted)] mt-2">
            Sign in with your admin credentials
          </p>
        </div>

        <div className="bg-[var(--background-secondary)] rounded-lg border border-[var(--border)] p-6">
          <Suspense fallback={<div className="h-64 animate-pulse bg-[var(--background-tertiary)] rounded" />}>
            <AdminLoginClient />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
