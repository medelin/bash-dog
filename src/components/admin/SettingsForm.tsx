'use client'

import { useState } from 'react'
import { Save } from 'lucide-react'

export function SettingsForm() {
  const [saving, setSaving] = useState(false)

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
          Site Name
        </label>
        <input
          type="text"
          defaultValue="bash.dog"
          disabled
          className="w-full px-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                   text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                   focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20
                   disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <p className="text-xs text-[var(--foreground-subtle)] mt-1">
          Configured via environment variable
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
          Site URL
        </label>
        <input
          type="url"
          defaultValue="https://bash.dog"
          disabled
          className="w-full px-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                   text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                   focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20
                   disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--foreground)] mb-1">
          Contact Email
        </label>
        <input
          type="email"
          defaultValue="dog@bash.dog"
          disabled
          className="w-full px-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                   text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                   focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20
                   disabled:opacity-50 disabled:cursor-not-allowed"
        />
      </div>

      <div className="pt-4 border-t border-[var(--border)]">
        <p className="text-xs text-[var(--foreground-subtle)]">
          Settings are managed through environment variables. Update your <code>.env</code> file and restart the server to apply changes.
        </p>
      </div>
    </div>
  )
}
