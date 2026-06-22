import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createHash } from 'crypto'
import { sendNewQuotePendingEmail } from '@/lib/email'
import { getClientIp } from '@/lib/client-ip'
import { findDuplicate, storeEmbedding } from '@/lib/dedup'
import { v4 as uuidv4 } from 'uuid'

function hashIP(ip: string): string {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) throw new Error('NEXTAUTH_SECRET is required for IP hashing')
  return createHash('sha256').update(ip + secret).digest('hex')
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      content,
      context,
      source,
      sourceDetail,
      targetSource,
      language,
      tags,
      submitterEmail,
    } = body

    // Validate required fields
    if (!content || typeof content !== 'string' || content.trim().length < 10) {
      return NextResponse.json(
        { error: 'Quote content must be at least 10 characters' },
        { status: 400 }
      )
    }

    if (content.length > 10000) {
      return NextResponse.json(
        { error: 'Quote content must be less than 10,000 characters' },
        { status: 400 }
      )
    }

    // Validate source
    const validSources = [
      'CHATGPT', 'CLAUDE', 'GEMINI', 'GROK', 'PERPLEXITY',
      'GITHUB_COPILOT', 'CURSOR', 'OPENCODE', 'ZED_AI',
      'CODEIUM', 'WINDSURF', 'OLLAMA', 'LM_STUDIO',
      'GPT4ALL', 'CLAUDE_CODE', 'DEVIN', 'AIDER',
      'SWE_AGENT', 'OTHER'
    ]

    if (!validSources.includes(source)) {
      return NextResponse.json(
        { error: 'Invalid AI source' },
        { status: 400 }
      )
    }

    // Validate language
    if (!['EN', 'PL'].includes(language)) {
      return NextResponse.json(
        { error: 'Invalid language' },
        { status: 400 }
      )
    }

    // Get IP hash for spam prevention (anti-spoof: trusts proxy hops, not raw XFF)
    const clientIP = getClientIp(request)
    const ipHash = hashIP(clientIP)

    // Check for recent submissions from same IP (rate limiting)
    const recentSubmissions = await prisma.quotes.count({
      where: {
        ipHash,
        createdAt: {
          gte: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes
        }
      }
    })

    if (recentSubmissions >= 5) {
      return NextResponse.json(
        { error: 'Too many submissions. Please wait before submitting again.' },
        { status: 429 }
      )
    }

    // Reject exact/semantic duplicates
    const duplicate = await findDuplicate(content.trim())
    if (duplicate) {
      return NextResponse.json(
        { error: 'This quote already exists', duplicateOf: duplicate.existingId },
        { status: 409 }
      )
    }

    // Create quote
    const quote = await prisma.quotes.create({
      data: {
        id: uuidv4(),
        content: content.trim(),
        context: context?.trim() || null,
        source,
        sourceDetail: sourceDetail?.trim() || null,
        targetSource: targetSource ? String(targetSource).toUpperCase() : null,
        language,
        status: 'PENDING',
        ipHash,
        submitterEmail: submitterEmail?.trim() || null,
        updatedAt: new Date(),
      }
    })

    // Persist embedding for future dedup/semantic search (best effort).
    void storeEmbedding(quote.id, quote.content)

    // Handle tags if provided
    if (tags && Array.isArray(tags) && tags.length > 0) {
      for (const tagName of tags) {
        if (typeof tagName === 'string' && tagName.trim()) {
          // Create or find tag
          const slug = tagName.trim().toLowerCase().replace(/[^a-z0-9]/g, '-')
          let tag = await prisma.tags.findUnique({
            where: { slug }
          })

          if (!tag) {
            tag = await prisma.tags.create({
              data: {
                id: uuidv4(),
                name: tagName.trim(),
                slug,
              }
            })
          }

          // Link tag to quote
          await prisma.quote_tags.create({
            data: {
              quoteId: quote.id,
              tagId: tag.id
            }
          })
        }
      }
    }

    // Notify admins about new quote (async, don't wait)
    const adminEmails = process.env.ADMIN_EMAILS?.split(',').filter(Boolean)
    if (adminEmails && adminEmails.length > 0) {
      for (const adminEmail of adminEmails) {
        sendNewQuotePendingEmail(
          adminEmail,
          quote.id,
          quote.content,
          source
        ).catch(err => console.error('Failed to send admin notification:', err))
      }
    }

    return NextResponse.json({
      success: true,
      quoteId: quote.id,
      message: 'Quote submitted successfully! It will be reviewed soon.'
    })
  } catch (error) {
    console.error('Submit quote error:', error)
    return NextResponse.json(
      { error: 'Failed to submit quote. Please try again.' },
      { status: 500 }
    )
  }
}
