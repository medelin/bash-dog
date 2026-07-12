import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { prisma } from '@/lib/prisma'
import { sendWeeklyDigestEmail } from '@/lib/email'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (!authHeader || !cronSecret || !safeEqual(authHeader, `Bearer ${cronSecret}`)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const daysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    
    const topQuotes = await prisma.quotes.findMany({
      where: {
        status: 'APPROVED',
        createdAt: { gte: daysAgo },
      },
      orderBy: { score: 'desc' },
      take: 10,
      select: {
        id: true,
        content: true,
        score: true,
        source: true,
      },
    })

    if (topQuotes.length === 0) {
      return NextResponse.json({ message: 'No quotes this week', sent: 0 })
    }

    const users = await prisma.users.findMany({
      where: {
        emailVerified: { not: null },
      },
      select: {
        email: true,
        name: true,
      },
    })

    if (users.length === 0) {
      return NextResponse.json({ message: 'No users to send to', sent: 0 })
    }

    let sent = 0
    let failed = 0

    for (const user of users) {
      if (!user.email) continue
      
      const success = await sendWeeklyDigestEmail(user.email, topQuotes)
      if (success) {
        sent++
      } else {
        failed++
      }
      
      await new Promise(resolve => setTimeout(resolve, 100))
    }

    return NextResponse.json({
      success: true,
      sent,
      failed,
      totalUsers: users.length,
      quotesCount: topQuotes.length,
    })
  } catch (error) {
    console.error('Weekly digest error:', error)
    return NextResponse.json(
      { error: 'Failed to send weekly digest' },
      { status: 500 }
    )
  }
}
