import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { v4 as uuidv4 } from 'uuid'
import { getClientIp, hashIp } from '@/lib/client-ip'
import { checkRateLimit } from '@/lib/rate-limit'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: quoteId } = await params
    const body = await request.json()
    const { value } = body // +1 for upvote, -1 for downvote

    // Validate vote value (like bash.org.pl: only +1 or -1)
    if (value !== 1 && value !== -1) {
      return NextResponse.json(
        { error: 'Invalid vote value. Must be 1 or -1' },
        { status: 400 }
      )
    }

    // Anti-spoof, durable rate limit: 30 votes/min per real client IP.
    const rl = await checkRateLimit('vote', getClientIp(request), 30, 60_000)
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      )
    }

    // Get IP hash for anonymous voting (uses the trusted, non-spoofable IP).
    const clientIP = getClientIp(request)
    const ipHash = hashIp(clientIP)

    const result = await prisma.$transaction(async (tx) => {
      const quote = await tx.quotes.findUnique({
        where: { id: quoteId },
        select: { id: true, status: true }
      })

      if (!quote) {
        return { status: 404 as const, body: { error: 'Quote not found' } }
      }

      if (quote.status !== 'APPROVED') {
        return { status: 403 as const, body: { error: 'Cannot vote on unapproved quotes' } }
      }

      // Check for existing vote from this IP (bash.org.pl style - one vote per IP)
      const existingVote = await tx.votes.findUnique({
        where: { quoteId_ipHash: { quoteId, ipHash } }
      })

      let action: 'created' | 'changed' | 'removed'
      let userVote: number | null

      if (existingVote && existingVote.value === value) {
        // Same vote - remove it (toggle off)
        await tx.votes.delete({ where: { id: existingVote.id } })
        await tx.quotes.update({
          where: { id: quoteId },
          data: value === 1 ? { upvotes: { decrement: 1 } } : { downvotes: { decrement: 1 } }
        })
        action = 'removed'
        userVote = null
      } else if (existingVote) {
        // Different vote - change it (swing of 2)
        await tx.votes.update({ where: { id: existingVote.id }, data: { value } })
        await tx.quotes.update({
          where: { id: quoteId },
          data:
            value === 1
              ? { upvotes: { increment: 1 }, downvotes: { decrement: 1 } }
              : { upvotes: { decrement: 1 }, downvotes: { increment: 1 } }
        })
        action = 'changed'
        userVote = value
      } else {
        // New vote
        await tx.votes.create({ data: { id: uuidv4(), quoteId, ipHash, value } })
        await tx.quotes.update({
          where: { id: quoteId },
          data: value === 1 ? { upvotes: { increment: 1 } } : { downvotes: { increment: 1 } }
        })
        action = 'created'
        userVote = value
      }

      // Recompute score atomically from the counters we just wrote, in a
      // single parameterized statement (no read-then-write race between
      // concurrent voters on the same quote).
      await tx.$executeRaw`UPDATE "quotes" SET "score" = "upvotes" - "downvotes" WHERE "id" = ${quoteId}`

      const updated = await tx.quotes.findUniqueOrThrow({
        where: { id: quoteId },
        select: { score: true, upvotes: true, downvotes: true }
      })

      return {
        status: 200 as const,
        body: {
          success: true,
          action,
          score: updated.score,
          upvotes: updated.upvotes,
          downvotes: updated.downvotes,
          userVote
        }
      }
    })

    return NextResponse.json(result.body, { status: result.status })
  } catch (error) {
    console.error('Vote error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET - Check current user's vote status
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: quoteId } = await params

    const clientIP = getClientIp(request)
    const ipHash = hashIp(clientIP)

    const quote = await prisma.quotes.findUnique({
      where: { id: quoteId },
      select: {
        id: true,
        score: true,
        upvotes: true,
        downvotes: true,
        status: true
      }
    })

    if (!quote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    // Check if user has voted
    const existingVote = await prisma.votes.findUnique({
      where: { quoteId_ipHash: { quoteId, ipHash } },
      select: { value: true }
    })

    return NextResponse.json({
      quoteId,
      score: quote.score,
      upvotes: quote.upvotes,
      downvotes: quote.downvotes,
      userVote: existingVote?.value || null
    })
  } catch (error) {
    console.error('Get vote error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
