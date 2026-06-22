import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAgent } from '@/lib/api-auth'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAgent(request)
    if (!authResult || authResult instanceof Response) {
      return authResult || NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const agent = authResult
    const body = await request.json().catch(() => ({}))
    const { status, metadata } = body

    await Promise.all([
      prisma.agents.update({
        where: { id: agent.id },
        data: {
          lastHeartbeat: new Date(),
        },
      }),
      prisma.heartbeats.create({
        data: {
          id: uuidv4(),
          agentId: agent.id,
          status: status || 'active',
          metadata: metadata || undefined,
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Heartbeat error:', error)
    return NextResponse.json(
      { error: 'Heartbeat failed' },
      { status: 500 }
    )
  }
}
