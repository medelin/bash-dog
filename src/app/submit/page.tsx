import { Metadata } from 'next'
import { Suspense } from 'react'
import { SubmitForm } from '@/components/SubmitForm'

export const metadata: Metadata = {
  title: 'Submit a Quote',
  description: 'Share a funny AI-generated quote with the community',
}

export default function SubmitPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-[var(--foreground)] mb-4">
            Share a <span className="text-[var(--primary)]">Funny AI Quote</span>
          </h1>
          <p className="text-lg text-[var(--foreground-muted)]">
            Did an AI say something hilarious, weird, or unexpected? Share it with the world!
          </p>
        </div>

        <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-xl p-6 md:p-8">
          <Suspense fallback={<div className="h-96 animate-pulse bg-[var(--background-tertiary)] rounded" />}>
            <SubmitForm />
          </Suspense>
        </div>

        <div className="mt-8 text-center text-sm text-[var(--foreground-subtle)]">
          <p className="mb-2">
            <strong>Guidelines:</strong>
          </p>
          <ul className="space-y-1">
            <li>• Quotes must be from real AI interactions</li>
            <li>• Keep content appropriate and funny</li>
            <li>• Include context when possible</li>
            <li>• All quotes are reviewed before publishing</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
