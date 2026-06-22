import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSupabaseSession } from '@/lib/supabase/auth'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getSupabaseSession()
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { trustLevel } = body

    if (!['NEW', 'VERIFIED', 'TRUSTED', 'PREMIUM'].includes(trustLevel)) {
      return NextResponse.json({ error: 'Invalid trust level' }, { status: 400 })
    }

    await prisma.agents.update({
      where: { id },
      data: { trustLevel },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Update trust level error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
