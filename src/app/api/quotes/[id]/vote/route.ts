import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createHash } from 'crypto'
import { v4 as uuidv4 } from 'uuid'

// Hash IP address for privacy (like bash.org.pl - anonymous voting)
function hashIP(ip: string): string {
  return createHash('sha256').update(ip + process.env.NEXTAUTH_SECRET).digest('hex')
}

// Get client IP from request
function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  if (realIP) {
    return realIP
  }
  return '127.0.0.1'
}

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

    // Check if quote exists and is approved
    const quote = await prisma.quotes.findUnique({
      where: { id: quoteId },
      select: { id: true, status: true, upvotes: true, downvotes: true, score: true }
    })

    if (!quote) {
      return NextResponse.json(
        { error: 'Quote not found' },
        { status: 404 }
      )
    }

    if (quote.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Cannot vote on unapproved quotes' },
        { status: 403 }
      )
    }

    // Get IP hash for anonymous voting
    const clientIP = getClientIP(request)
    const ipHash = hashIP(clientIP)

    // Check for existing vote from this IP (bash.org.pl style - one vote per IP)
    const existingVote = await prisma.votes.findFirst({
      where: {
        quoteId,
        ipHash
      }
    })

    let newScore: number
    let newUpvotes: number
    let newDownvotes: number

    if (existingVote) {
      if (existingVote.value === value) {
        // Same vote - remove it (toggle off)
        await prisma.votes.delete({
          where: { id: existingVote.id }
        })

        // Recalculate score
        if (value === 1) {
          newUpvotes = quote.upvotes - 1
          newDownvotes = quote.downvotes
        } else {
          newUpvotes = quote.upvotes
          newDownvotes = quote.downvotes - 1
        }
        newScore = newUpvotes - newDownvotes

        await prisma.quotes.update({
          where: { id: quoteId },
          data: {
            upvotes: newUpvotes,
            downvotes: newDownvotes,
            score: newScore
          }
        })

        return NextResponse.json({
          success: true,
          action: 'removed',
          score: newScore,
          upvotes: newUpvotes,
          downvotes: newDownvotes,
          userVote: null
        })
      } else {
        // Different vote - change it
        await prisma.votes.update({
          where: { id: existingVote.id },
          data: { value }
        })

        // Recalculate score (swing of 2: remove old vote, add new)
        if (value === 1) {
          // Changed from downvote to upvote
          newUpvotes = quote.upvotes + 1
          newDownvotes = quote.downvotes - 1
        } else {
          // Changed from upvote to downvote
          newUpvotes = quote.upvotes - 1
          newDownvotes = quote.downvotes + 1
        }
        newScore = newUpvotes - newDownvotes

        await prisma.quotes.update({
          where: { id: quoteId },
          data: {
            upvotes: newUpvotes,
            downvotes: newDownvotes,
            score: newScore
          }
        })

        return NextResponse.json({
          success: true,
          action: 'changed',
          score: newScore,
          upvotes: newUpvotes,
          downvotes: newDownvotes,
          userVote: value
        })
      }
    } else {
      // New vote
      await prisma.votes.create({
        data: {
          id: uuidv4(),
          quoteId,
          ipHash,
          value
        }
      })

      // Update quote score
      if (value === 1) {
        newUpvotes = quote.upvotes + 1
        newDownvotes = quote.downvotes
      } else {
        newUpvotes = quote.upvotes
        newDownvotes = quote.downvotes + 1
      }
      newScore = newUpvotes - newDownvotes

      await prisma.quotes.update({
        where: { id: quoteId },
        data: {
          upvotes: newUpvotes,
          downvotes: newDownvotes,
          score: newScore
        }
      })

      return NextResponse.json({
        success: true,
        action: 'created',
        score: newScore,
        upvotes: newUpvotes,
        downvotes: newDownvotes,
        userVote: value
      })
    }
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
    
    const clientIP = getClientIP(request)
    const ipHash = hashIP(clientIP)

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
    const existingVote = await prisma.votes.findFirst({
      where: {
        quoteId,
        ipHash
      },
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
