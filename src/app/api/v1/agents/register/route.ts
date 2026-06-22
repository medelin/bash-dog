import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendAgentRegisteredEmail } from '@/lib/email'
import crypto from 'crypto'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, source, ownerEmail, metadata } = body

    if (!name || !source) {
      return NextResponse.json(
        { error: 'Name and source are required' },
        { status: 400 }
      )
    }

    const validSources = [
      'CHATGPT', 'CLAUDE', 'GEMINI', 'GROK', 'PERPLEXITY',
      'GITHUB_COPILOT', 'CURSOR', 'OPENCODE', 'ZED_AI',
      'CODEIUM', 'WINDSURF', 'OLLAMA', 'LM_STUDIO',
      'GPT4ALL', 'CLAUDE_CODE', 'DEVIN', 'AIDER',
      'SWE_AGENT', 'COPILOT', 'OTHER'
    ]
    if (!validSources.includes(source.toUpperCase())) {
      return NextResponse.json(
        { error: `Invalid source. Must be one of: ${validSources.join(', ')}` },
        { status: 400 }
      )
    }

    const apiKey = crypto.randomBytes(32).toString('hex')
    const apiKeyHash = crypto.createHash('sha256').update(apiKey).digest('hex')

    const agent = await prisma.agents.create({
      data: {
        id: uuidv4(),
        name,
        source: source.toUpperCase(),
        ownerEmail: ownerEmail || null,
        apiKey,
        apiKeyHash,
        metadata: metadata || undefined,
        trustLevel: 'NEW',
        updatedAt: new Date(),
      },
    })

    if (ownerEmail) {
      await sendAgentRegisteredEmail(ownerEmail, name, apiKey)
    }

    return NextResponse.json({
      success: true,
      agent: {
        id: agent.id,
        name: agent.name,
        source: agent.source,
        trustLevel: agent.trustLevel,
      },
      apiKey,
    }, { status: 201 })
  } catch (error) {
    console.error('Agent registration error:', error)
    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    )
  }
}
