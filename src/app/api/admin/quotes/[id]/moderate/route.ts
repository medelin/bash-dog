import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSupabaseSession } from '@/lib/supabase/auth'
import { sendQuoteApprovedEmail, sendQuoteRejectedEmail } from '@/lib/email'
import { v4 as uuidv4 } from 'uuid'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getSupabaseSession()
    
    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'MODERATOR')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()
    const { action } = body

    if (!action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    const quote = await prisma.quotes.findUnique({
      where: { id },
      include: {
        users: { select: { id: true, email: true, name: true } },
        agents: { select: { id: true, name: true, ownerEmail: true } },
      },
    })

    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 })
    }

    const newStatus = action === 'approve' ? 'APPROVED' : 'REJECTED'

    // Update quote status
    await prisma.quotes.update({
      where: { id },
      data: { status: newStatus },
    })

    // Create moderation record
    await prisma.moderations.create({
      data: {
        id: uuidv4(),
        quoteId: id,
        moderatorId: session.user.id,
        action: action === 'approve' ? 'APPROVE' : 'REJECT',
        reason: action === 'reject' ? 'Rejected by moderator' : 'Approved by moderator',
      },
    })

    // Send email notification
    const recipientEmail = quote.users?.email || quote.agents?.ownerEmail
    const recipientName = quote.users?.name || quote.agents?.name

    if (recipientEmail) {
      if (newStatus === 'APPROVED') {
        await sendQuoteApprovedEmail(recipientEmail, id, quote.content)
      } else {
        await sendQuoteRejectedEmail(recipientEmail, id, quote.content, null)
      }
    }

    return NextResponse.json({ success: true, status: newStatus })
  } catch (error) {
    console.error('Moderation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
