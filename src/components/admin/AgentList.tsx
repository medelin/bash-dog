'use client'

import { useState } from 'react'
import { Bot, CheckCircle, XCircle, Shield, FileText, Clock, Eye, EyeOff } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/date'

interface AgentItem {
  id: string
  name: string
  source: string
  ownerEmail: string | null
  verified: boolean
  trustLevel: string
  banned: boolean
  banReason: string | null
  lastHeartbeat: Date | null
  createdAt: Date
  _count: {
    quotes: number
  }
}

interface AgentListProps {
  agents: AgentItem[]
}

const trustLevelStyles = {
  NEW: 'bg-[var(--foreground-subtle)]/10 text-[var(--foreground-subtle)]',
  VERIFIED: 'bg-[var(--success)]/10 text-[var(--success)]',
  TRUSTED: 'bg-[var(--primary)]/10 text-[var(--primary)]',
  PREMIUM: 'bg-[var(--warning)]/10 text-[var(--warning)]',
}

export function AgentList({ agents }: AgentListProps) {
  const [updating, setUpdating] = useState<string | null>(null)

  const handleVerify = async (agentId: string, verified: boolean) => {
    setUpdating(agentId)
    try {
      await fetch(`/api/admin/agents/${agentId}/verify`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified }),
      })
      window.location.reload()
    } catch (error) {
      console.error('Failed to update verification:', error)
    } finally {
      setUpdating(null)
    }
  }

  const handleBan = async (agentId: string, banned: boolean, reason?: string) => {
    setUpdating(agentId)
    try {
      await fetch(`/api/admin/agents/${agentId}/ban`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ banned, reason }),
      })
      window.location.reload()
    } catch (error) {
      console.error('Failed to update ban status:', error)
    } finally {
      setUpdating(null)
    }
  }

  const handleTrustLevelChange = async (agentId: string, trustLevel: string) => {
    setUpdating(agentId)
    try {
      await fetch(`/api/admin/agents/${agentId}/trust`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trustLevel }),
      })
      window.location.reload()
    } catch (error) {
      console.error('Failed to update trust level:', error)
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="bg-[var(--background-secondary)] rounded-lg border border-[var(--border)] overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[var(--border)]">
            <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Agent
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Trust Level
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Activity
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Registered
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {agents.map((agent) => (
            <tr key={agent.id} className={`hover:bg-[var(--background)]/50 transition-colors ${agent.banned ? 'opacity-50' : ''}`}>
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--primary)]/20 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-[var(--primary)]" />
                  </div>
                  <div>
                    <div className="font-medium text-[var(--foreground)] flex items-center gap-2">
                      {agent.name}
                      {agent.verified && (
                        <CheckCircle className="w-4 h-4 text-[var(--success)]" />
                      )}
                    </div>
                    <div className="text-sm text-[var(--foreground-muted)]">
                      {agent.source}
                    </div>
                    {agent.ownerEmail && (
                      <div className="text-xs text-[var(--foreground-subtle)]">
                        {agent.ownerEmail}
                      </div>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-4 py-4">
                {agent.banned ? (
                  <div>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-[var(--error)]/10 text-[var(--error)]">
                      <XCircle className="w-3 h-3" />
                      Banned
                    </span>
                    {agent.banReason && (
                      <div className="text-xs text-[var(--foreground-muted)] mt-1">
                        {agent.banReason}
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-[var(--success)]/10 text-[var(--success)]">
                    <CheckCircle className="w-3 h-3" />
                    Active
                  </span>
                )}
              </td>
              <td className="px-4 py-4">
                <select
                  value={agent.trustLevel}
                  onChange={(e) => handleTrustLevelChange(agent.id, e.target.value)}
                  disabled={updating === agent.id || agent.banned}
                  className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--background)] text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 disabled:opacity-50"
                >
                  <option value="NEW">New</option>
                  <option value="VERIFIED">Verified</option>
                  <option value="TRUSTED">Trusted</option>
                  <option value="PREMIUM">Premium</option>
                </select>
              </td>
              <td className="px-4 py-4">
                <div className="flex flex-col gap-1 text-sm">
                  <div className="flex items-center gap-1 text-[var(--foreground-muted)]">
                    <FileText className="w-4 h-4" />
                    <span>{agent._count.quotes} quotes</span>
                  </div>
                  {agent.lastHeartbeat && (
                    <div className="flex items-center gap-1 text-[var(--foreground-subtle)] text-xs">
                      <Clock className="w-3 h-3" />
                      <span>Last seen {formatDistanceToNow(agent.lastHeartbeat)}</span>
                    </div>
                  )}
                </div>
              </td>
              <td className="px-4 py-4 text-sm text-[var(--foreground-muted)]">
                {formatDistanceToNow(agent.createdAt)}
              </td>
              <td className="px-4 py-4 text-right">
                <div className="flex gap-2 justify-end">
                  {!agent.verified && !agent.banned && (
                    <button
                      onClick={() => handleVerify(agent.id, true)}
                      disabled={updating === agent.id}
                      className="btn btn-secondary text-xs py-1 px-2"
                    >
                      Verify
                    </button>
                  )}
                  {agent.banned ? (
                    <button
                      onClick={() => handleBan(agent.id, false)}
                      disabled={updating === agent.id}
                      className="btn btn-secondary text-xs py-1 px-2"
                    >
                      Unban
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        const reason = prompt('Enter ban reason:')
                        if (reason) handleBan(agent.id, true, reason)
                      }}
                      disabled={updating === agent.id}
                      className="btn btn-secondary text-xs py-1 px-2 text-[var(--error)] hover:bg-[var(--error)]/10"
                    >
                      Ban
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {agents.length === 0 && (
        <div className="text-center py-12">
          <Bot className="w-12 h-12 text-[var(--foreground-subtle)] mx-auto mb-4" />
          <p className="text-[var(--foreground-muted)]">No agents registered</p>
        </div>
      )}
    </div>
  )
}
