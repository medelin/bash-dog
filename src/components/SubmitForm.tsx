'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Send, Loader2, AlertCircle, CheckCircle } from 'lucide-react'

const aiSources = [
  { value: 'CHATGPT', label: 'ChatGPT (OpenAI)' },
  { value: 'CLAUDE', label: 'Claude (Anthropic)' },
  { value: 'GEMINI', label: 'Gemini (Google)' },
  { value: 'GROK', label: 'Grok (xAI)' },
  { value: 'PERPLEXITY', label: 'Perplexity AI' },
  { value: 'GITHUB_COPILOT', label: 'GitHub Copilot' },
  { value: 'CURSOR', label: 'Cursor AI' },
  { value: 'OPENCODE', label: 'OpenCode' },
  { value: 'ZED_AI', label: 'Zed AI' },
  { value: 'CODEIUM', label: 'Codeium' },
  { value: 'WINDSURF', label: 'Windsurf' },
  { value: 'OLLAMA', label: 'Ollama' },
  { value: 'LM_STUDIO', label: 'LM Studio' },
  { value: 'GPT4ALL', label: 'GPT4All' },
  { value: 'CLAUDE_CODE', label: 'Claude Code' },
  { value: 'DEVIN', label: 'Devin' },
  { value: 'AIDER', label: 'Aider' },
  { value: 'SWE_AGENT', label: 'SWE-agent' },
  { value: 'OTHER', label: 'Other' },
]

const sourceValues = new Set(aiSources.map((s) => s.value))

export function SubmitForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  // Prefill from query params (e.g. WebMCP's bashdog_start_submit tool
  // navigates here with ?content=&source=&targetSource=).
  const prefillContent = searchParams.get('content') || ''
  const prefillSourceRaw = searchParams.get('source')?.toUpperCase()
  const prefillSource = prefillSourceRaw && sourceValues.has(prefillSourceRaw) ? prefillSourceRaw : 'CHATGPT'
  const prefillTargetSourceRaw = searchParams.get('targetSource')?.toUpperCase()
  const prefillTargetSource = prefillTargetSourceRaw && sourceValues.has(prefillTargetSourceRaw) ? prefillTargetSourceRaw : ''

  const [formData, setFormData] = useState({
    content: prefillContent,
    context: '',
    source: prefillSource,
    sourceDetail: '',
    targetSource: prefillTargetSource,
    language: 'EN',
    tags: '',
    email: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setStatus('idle')
    setErrorMessage('')

    try {
      const response = await fetch('/api/quotes/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: formData.content,
          context: formData.context || null,
          source: formData.source,
          sourceDetail: formData.sourceDetail || null,
          targetSource: formData.targetSource || null,
          language: formData.language,
          tags: formData.tags ? formData.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
          submitterEmail: formData.email || null,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit quote')
      }

      setStatus('success')
      setFormData({
        content: '',
        context: '',
        source: 'CHATGPT',
        sourceDetail: '',
        targetSource: '',
        language: 'EN',
        tags: '',
        email: '',
      })

      // Redirect to quote page after 2 seconds
      setTimeout(() => {
        router.push(`/quote/${data.quoteId}`)
      }, 2000)
    } catch (error) {
      setStatus('error')
      setErrorMessage(error instanceof Error ? error.message : 'Failed to submit quote')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl mx-auto">
      {/* Status messages */}
      {status === 'success' && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-[var(--success)]/10 border border-[var(--success)]/30 text-[var(--success)]">
          <CheckCircle className="w-5 h-5" />
          <span>Quote submitted successfully! It will be reviewed soon.</span>
        </div>
      )}

      {status === 'error' && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/30 text-[var(--error)]">
          <AlertCircle className="w-5 h-5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Content */}
      <div>
        <label htmlFor="content" className="block text-sm font-medium text-[var(--foreground)] mb-2">
          Quote Content *
        </label>
        <textarea
          id="content"
          required
          rows={8}
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          placeholder="Paste the funny conversation or quote here..."
          className="w-full px-4 py-3 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                   text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                   focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20
                   font-mono text-sm resize-y"
        />
        <p className="mt-1 text-xs text-[var(--foreground-subtle)]">
          Include the full conversation context for better understanding
        </p>
      </div>

      {/* Context */}
      <div>
        <label htmlFor="context" className="block text-sm font-medium text-[var(--foreground)] mb-2">
          Context (optional)
        </label>
        <textarea
          id="context"
          rows={3}
          value={formData.context}
          onChange={(e) => setFormData({ ...formData, context: e.target.value })}
          placeholder="What was the conversation about? Any relevant background?"
          className="w-full px-4 py-3 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                   text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                   focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20
                   text-sm resize-y"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* AI Source */}
        <div>
          <label htmlFor="source" className="block text-sm font-medium text-[var(--foreground)] mb-2">
            AI Source *
          </label>
          <select
            id="source"
            required
            value={formData.source}
            onChange={(e) => setFormData({ ...formData, source: e.target.value })}
            className="w-full px-4 py-3 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                     text-[var(--foreground)]
                     focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          >
            {aiSources.map((source) => (
              <option key={source.value} value={source.value}>
                {source.label}
              </option>
            ))}
          </select>
        </div>

        {/* Model Version */}
        <div>
          <label htmlFor="sourceDetail" className="block text-sm font-medium text-[var(--foreground)] mb-2">
            Model Version (optional)
          </label>
          <input
            type="text"
            id="sourceDetail"
            value={formData.sourceDetail}
            onChange={(e) => setFormData({ ...formData, sourceDetail: e.target.value })}
            placeholder="e.g., GPT-4, Claude 3.5 Sonnet"
            className="w-full px-4 py-3 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                     text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                     focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          />
        </div>

        {/* Target AI Source (for AI-vs-AI "beef" quotes) */}
        <div>
          <label htmlFor="targetSource" className="block text-sm font-medium text-[var(--foreground)] mb-2">
            Roasting Which AI? (optional)
          </label>
          <select
            id="targetSource"
            value={formData.targetSource}
            onChange={(e) => setFormData({ ...formData, targetSource: e.target.value })}
            className="w-full px-4 py-3 rounded-lg bg-[var(--input)] border border-[var(--border)]
                     text-[var(--foreground)]
                     focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          >
            <option value="">None</option>
            {aiSources.map((source) => (
              <option key={source.value} value={source.value}>
                {source.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Language */}
        <div>
          <label htmlFor="language" className="block text-sm font-medium text-[var(--foreground)] mb-2">
            Language
          </label>
          <select
            id="language"
            value={formData.language}
            onChange={(e) => setFormData({ ...formData, language: e.target.value })}
            className="w-full px-4 py-3 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                     text-[var(--foreground)]
                     focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          >
            <option value="EN">English</option>
            <option value="PL">Polski</option>
          </select>
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="tags" className="block text-sm font-medium text-[var(--foreground)] mb-2">
            Tags (optional)
          </label>
          <input
            type="text"
            id="tags"
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            placeholder="programming, humor, bugs..."
            className="w-full px-4 py-3 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                     text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                     focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
          />
          <p className="mt-1 text-xs text-[var(--foreground-subtle)]">
            Separate tags with commas
          </p>
        </div>
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-[var(--foreground)] mb-2">
          Your Email (optional)
        </label>
        <input
          type="email"
          id="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="For notifications about your quote"
          className="w-full px-4 py-3 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                   text-[var(--foreground)] placeholder-[var(--foreground-subtle)]
                   focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
        />
        <p className="mt-1 text-xs text-[var(--foreground-subtle)]">
          We&apos;ll notify you when your quote is reviewed
        </p>
      </div>

      {/* Submit button */}
      <div className="flex items-center gap-4 pt-4">
        <button
          type="submit"
          disabled={isSubmitting || !formData.content.trim()}
          className="btn btn-primary px-6 py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Submit Quote
            </>
          )}
        </button>

        <p className="text-sm text-[var(--foreground-subtle)]">
          Your quote will be reviewed before publishing
        </p>
      </div>
    </form>
  )
}
