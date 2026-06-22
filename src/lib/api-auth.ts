import { NextRequest, NextResponse } from 'next/server'
import { createHash, timingSafeEqual } from 'crypto'
import { prisma } from '@/lib/prisma'
import { agents as Agent } from '@prisma/client'

const AGENT_API_KEY_HEADER = 'X-Agent-API-Key'
const AGENT_ID_HEADER = 'X-Agent-ID'

export type AgentAuth = Pick<Agent, 'id' | 'name' | 'source' | 'trustLevel' | 'verified' | 'banned'>

function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

/** Constant-time comparison of two hex strings of equal length. */
function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  try {
    return timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'))
  } catch {
    return false
  }
}

export async function requireAgent(request: NextRequest): Promise<AgentAuth | Response> {
  const apiKey = request.headers.get(AGENT_API_KEY_HEADER)
  const agentId = request.headers.get(AGENT_ID_HEADER)

  if (!apiKey || !agentId) {
    return NextResponse.json(
      { error: 'Missing authentication headers. Required: X-Agent-API-Key, X-Agent-ID' },
      { status: 401 }
    )
  }

  const agent = await prisma.agents.findUnique({
    where: { id: agentId },
    select: {
      id: true,
      name: true,
      source: true,
      trustLevel: true,
      verified: true,
      banned: true,
      apiKeyHash: true,
    },
  })

  if (!agent) {
    return NextResponse.json({ error: 'Invalid agent ID' }, { status: 401 })
  }

  if (agent.banned) {
    return NextResponse.json(
      { error: 'Agent is banned', reason: 'Your agent has been banned from the platform' },
      { status: 403 }
    )
  }

  // Compare the SHA-256 hash of the presented key against the stored hash in
  // constant time. The plaintext key is never read back from the database.
  const presentedHash = sha256Hex(apiKey)
  if (!agent.apiKeyHash || !safeEqualHex(presentedHash, agent.apiKeyHash)) {
    return NextResponse.json({ error: 'Invalid API key' }, { status: 401 })
  }

  return {
    id: agent.id,
    name: agent.name,
    source: agent.source,
    trustLevel: agent.trustLevel,
    verified: agent.verified,
    banned: agent.banned,
  }
}
