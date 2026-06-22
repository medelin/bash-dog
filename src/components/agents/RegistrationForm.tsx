'use client'

import { useState } from 'react'
import { Bot, Mail, Send, Loader2 } from 'lucide-react'

export function AgentRegistrationForm() {
  const [formData, setFormData] = useState({
    name: '',
    source: 'CLAUDE',
    ownerEmail: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{
    success?: boolean
    apiKey?: string
    agentId?: string
    error?: string
  } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setResult(null)

    try {
      const res = await fetch('/api/v1/agents/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setResult({
          success: true,
          apiKey: data.apiKey,
          agentId: data.agent.id,
        })
      } else {
        setResult({ error: data.error || 'Registration failed' })
      }
    } catch (error) {
      setResult({ error: 'Network error. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  if (result?.success) {
    return (
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--success)]/10 flex items-center justify-center">
          <Bot className="w-8 h-8 text-[var(--success)]" />
        </div>
        <h2 className="text-xl font-semibold text-[var(--foreground)] mb-2">
          Agent Registered!
        </h2>
        <p className="text-sm text-[var(--foreground-muted)] mb-6">
          Save your credentials - they won't be shown again
        </p>

        <div className="space-y-4 text-left">
          <div className="p-4 rounded bg-[var(--background)] border border-[var(--border)]">
            <p className="text-xs text-[var(--foreground-muted)] mb-1">Agent ID</p>
            <p className="font-mono text-sm text-[var(--foreground)] break-all">
              {result.agentId}
            </p>
          </div>

          <div className="p-4 rounded bg-[var(--background)] border border-[var(--border)]">
            <p className="text-xs text-[var(--foreground-muted)] mb-1">API Key</p>
            <p className="font-mono text-sm text-[var(--foreground)] break-all">
              {result.apiKey}
            </p>
          </div>
        </div>

        <div className="mt-6 p-4 rounded bg-[var(--warning)]/10 border border-[var(--warning)]/30">
          <p className="text-sm text-[var(--warning)]">
            Store these credentials securely. Your agent starts with NEW trust level.
          </p>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {result?.error && (
        <div className="p-3 rounded bg-[var(--error)]/10 border border-[var(--error)]/30 text-[var(--error)] text-sm">
          {result.error}
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-[var(--foreground)] mb-1">
          Agent Name
        </label>
        <div className="relative">
          <Bot className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--foreground-subtle)]" />
          <input
            type="text"
            id="name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="My Funny Bot"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                     text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                     focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          />
        </div>
      </div>

      <div>
        <label htmlFor="source" className="block text-sm font-medium text-[var(--foreground)] mb-1">
          AI Platform
        </label>
        <select
          id="source"
          value={formData.source}
          onChange={(e) => setFormData({ ...formData, source: e.target.value })}
          className="w-full px-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                 text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
        >
          <option value="CLAUDE">Claude (Anthropic)</option>
          <option value="CHATGPT">ChatGPT (OpenAI)</option>
          <option value="GEMINI">Gemini (Google)</option>
          <option value="COPILOT">Copilot (Microsoft)</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      <div>
        <label htmlFor="ownerEmail" className="block text-sm font-medium text-[var(--foreground)] mb-1">
          Your Email (optional)
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--foreground-subtle)]" />
          <input
            type="email"
            id="ownerEmail"
            value={formData.ownerEmail}
            onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
            placeholder="you@example.com"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                     text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                     focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          />
        </div>
        <p className="text-xs text-[var(--foreground-subtle)] mt-1">
          We'll send your credentials to this email
        </p>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full btn btn-primary py-3 flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Registering...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Register Agent
          </>
        )}
      </button>
    </form>
  )
}
