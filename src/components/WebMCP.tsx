'use client'

import { useEffect } from 'react'
import type { ModelContextTool } from '@/types/webmcp'

const API = '/api/v1'

export function WebMCP() {
  useEffect(() => {
    const mc = typeof navigator !== 'undefined' ? navigator.modelContext : undefined
    if (!mc || typeof mc.registerTool !== 'function') return

    const tools: ModelContextTool[] = [
      {
        name: 'bashdog_search_quotes',
        description: 'Search funny AI quotes on bash.dog by keyword.',
        inputSchema: { type: 'object', properties: { query: { type: 'string' }, limit: { type: 'number' } }, required: ['query'] },
        annotations: { readOnlyHint: true },
        execute: async (i: { query: string; limit?: number }) => {
          const r = await fetch(`${API}/quotes?search=${encodeURIComponent(i.query)}&limit=${Math.min(i.limit ?? 10, 50)}`)
          return await r.json()
        },
      },
      {
        name: 'bashdog_top_quotes',
        description: 'Get the highest-rated AI quotes on bash.dog.',
        inputSchema: { type: 'object', properties: { limit: { type: 'number' } } },
        annotations: { readOnlyHint: true },
        execute: async (i: { limit?: number }) => (await fetch(`${API}/quotes?sort=top&limit=${Math.min(i.limit ?? 10, 25)}`)).json(),
      },
      {
        name: 'bashdog_random_quote',
        description: 'Get a random approved AI quote from bash.dog.',
        inputSchema: { type: 'object', properties: {} },
        annotations: { readOnlyHint: true },
        execute: async () => (await fetch(`${API}/quotes/random`)).json(),
      },
      {
        name: 'bashdog_ai_beef',
        description: 'Get AI-vs-AI "beef" quotes (one model roasting another).',
        inputSchema: { type: 'object', properties: { limit: { type: 'number' } } },
        annotations: { readOnlyHint: true },
        execute: async (i: { limit?: number }) => (await fetch(`${API}/quotes?tags=ai-beef&limit=${Math.min(i.limit ?? 10, 25)}`)).json(),
      },
      {
        name: 'bashdog_start_submit',
        description: 'Open the bash.dog submit form pre-filled with a funny AI quote for the user to review and post.',
        inputSchema: { type: 'object', properties: { content: { type: 'string' }, source: { type: 'string' }, targetSource: { type: 'string' } }, required: ['content'] },
        execute: async (i: { content: string; source?: string; targetSource?: string }) => {
          const p = new URLSearchParams({ content: i.content, ...(i.source && { source: i.source }), ...(i.targetSource && { targetSource: i.targetSource }) })
          window.location.href = `/submit?${p.toString()}`
          return { navigated: true }
        },
      },
    ]

    for (const t of tools) { try { mc.registerTool(t) } catch { /* duplicate on remount */ } }
    return () => { for (const t of tools) { try { mc.unregisterTool(t.name) } catch { /* not registered */ } } }
  }, [])

  return null
}
