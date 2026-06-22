import { getSupabaseSession } from '@/lib/supabase/auth'
import { redirect } from 'next/navigation'
import { SettingsForm } from '@/components/admin/SettingsForm'
import { TwoFactorSettings } from '@/components/admin/TwoFactorSettings'
import { Shield, Sliders } from 'lucide-react'

export default async function AdminSettingsPage() {
  const session = await getSupabaseSession()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/')
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-[var(--foreground)] mb-6">Settings</h1>
      
      <div className="max-w-2xl space-y-6">
        <div className="bg-[var(--background-secondary)] rounded-lg border border-[var(--border)] p-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-5 h-5 text-[var(--primary)]" />
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Security</h2>
          </div>
          <TwoFactorSettings />
        </div>

        <div className="bg-[var(--background-secondary)] rounded-lg border border-[var(--border)] p-6">
          <div className="flex items-center gap-3 mb-4">
            <Sliders className="w-5 h-5 text-[var(--primary)]" />
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Site Configuration</h2>
          </div>
          <SettingsForm />
        </div>

        <div className="bg-[var(--background-secondary)] rounded-lg border border-[var(--border)] p-6">
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">Moderation Settings</h2>
          <p className="text-sm text-[var(--foreground-muted)]">
            Configure AI pre-moderation thresholds and auto-approval rules.
          </p>
          <div className="mt-4 p-4 rounded bg-[var(--background)] border border-[var(--border)]">
            <p className="text-xs text-[var(--foreground-subtle)]">
              These settings are stored in environment variables. Update your .env file to change:
            </p>
            <ul className="mt-2 text-xs text-[var(--foreground-muted)] space-y-1 font-mono">
              <li>AI_MODERATION_ENABLED=true</li>
              <li>AI_MODERATION_THRESHOLD=0.7</li>
              <li>AUTO_APPROVE_TRUSTED_AGENTS=true</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
