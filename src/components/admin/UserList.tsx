'use client'

import { useState } from 'react'
import { User, Shield, FileText, ThumbsUp, MoreVertical, ShieldCheck, ShieldAlert } from 'lucide-react'
import { formatDistanceToNow } from '@/lib/date'

interface UserItem {
  id: string
  name: string | null
  email: string
  image: string | null
  role: string
  createdAt: Date
  _count: {
    quotes: number
    votes: number
  }
}

interface UserListProps {
  users: UserItem[]
}

const roleStyles = {
  USER: 'bg-[var(--primary)]/10 text-[var(--primary)]',
  MODERATOR: 'bg-[var(--warning)]/10 text-[var(--warning)]',
  ADMIN: 'bg-[var(--error)]/10 text-[var(--error)]',
}

export function UserList({ users }: UserListProps) {
  const [updating, setUpdating] = useState<string | null>(null)

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdating(userId)
    try {
      await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      })
      window.location.reload()
    } catch (error) {
      console.error('Failed to update role:', error)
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
              User
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Role
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Activity
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Joined
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-[var(--foreground-muted)] uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {users.map((user) => (
            <tr key={user.id} className="hover:bg-[var(--background)]/50 transition-colors">
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--primary)]/20 flex items-center justify-center overflow-hidden">
                    {user.image ? (
                      <img src={user.image} alt={user.name || 'User'} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5 text-[var(--primary)]" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-[var(--foreground)]">
                      {user.name || 'Anonymous'}
                    </div>
                    <div className="text-sm text-[var(--foreground-muted)]">
                      {user.email}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                    roleStyles[user.role as keyof typeof roleStyles] || roleStyles.USER
                  }`}
                >
                  {user.role === 'ADMIN' ? (
                    <ShieldAlert className="w-3 h-3" />
                  ) : user.role === 'MODERATOR' ? (
                    <ShieldCheck className="w-3 h-3" />
                  ) : (
                    <Shield className="w-3 h-3" />
                  )}
                  {user.role}
                </span>
              </td>
              <td className="px-4 py-4">
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-1 text-[var(--foreground-muted)]">
                    <FileText className="w-4 h-4" />
                    <span>{user._count.quotes}</span>
                  </div>
                  <div className="flex items-center gap-1 text-[var(--foreground-muted)]">
                    <ThumbsUp className="w-4 h-4" />
                    <span>{user._count.votes}</span>
                  </div>
                </div>
              </td>
              <td className="px-4 py-4 text-sm text-[var(--foreground-muted)]">
                {formatDistanceToNow(user.createdAt)}
              </td>
              <td className="px-4 py-4 text-right">
                <select
                  value={user.role}
                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                  disabled={updating === user.id}
                  className="px-2 py-1 rounded border border-[var(--border)] bg-[var(--background)] text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20"
                >
                  <option value="USER">User</option>
                  <option value="MODERATOR">Moderator</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {users.length === 0 && (
        <div className="text-center py-12">
          <User className="w-12 h-12 text-[var(--foreground-subtle)] mx-auto mb-4" />
          <p className="text-[var(--foreground-muted)]">No users found</p>
        </div>
      )}
    </div>
  )
}
