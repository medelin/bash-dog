import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendAgentRegisteredEmail } from '@/lib/email'
import { checkRateLimit } from '@/lib/rate-limit'
import { getClientIp } from '@/lib/client-ip'
import { validSources, isValidSource } from '@/lib/sources'
import crypto from 'crypto'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const rl = await checkRateLimit('register', getClientIp(request), 3, 3600_000)
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
    }

    const body = await request.json()
    const { name, source, ownerEmail, metadata } = body

    if (!name || !source) {
      return NextResponse.json(
        { error: 'Name and source are required' },
        { status: 400 }
      )
    }

    if (!isValidSource(source.toUpperCase())) {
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
