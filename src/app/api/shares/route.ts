import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { v4 as uuidv4 } from 'uuid'

type SharePlatform = 'TWITTER' | 'FACEBOOK' | 'LINKEDIN' | 'WHATSAPP' | 'TELEGRAM' | 'REDDIT' | 'COPY' | 'NATIVE'

interface ShareRequestBody {
  quoteId: string
  platform: SharePlatform
}

export async function POST(request: NextRequest) {
  try {
    const body: ShareRequestBody = await request.json()
    const { quoteId, platform } = body

    if (!quoteId || !platform) {
      return NextResponse.json(
        { error: 'quoteId and platform are required' },
        { status: 400 }
      )
    }

    // Validate platform
    const validPlatforms: SharePlatform[] = ['TWITTER', 'FACEBOOK', 'LINKEDIN', 'WHATSAPP', 'TELEGRAM', 'REDDIT', 'COPY', 'NATIVE']
    if (!validPlatforms.includes(platform)) {
      return NextResponse.json(
        { error: `Invalid platform. Must be one of: ${validPlatforms.join(', ')}` },
        { status: 400 }
      )
    }

    // Only allow sharing quotes that exist and are publicly approved.
    const quote = await prisma.quotes.findUnique({
      where: { id: quoteId, status: 'APPROVED' },
      select: { id: true },
    })
    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 })
    }

    // Create share record
    const share = await prisma.shares.create({
      data: {
        id: uuidv4(),
        quoteId,
        platform,
      },
    })

    // Update share counts
    await prisma.$transaction(async (tx) => {
      // Check if counts exist
      const existing = await tx.quote_share_counts.findUnique({
        where: { quoteId },
      })

      if (existing) {
        const updateData: Record<string, number | Date> = {}
        updateData[platform.toLowerCase()] = (existing[platform.toLowerCase() as keyof typeof existing] as number) + 1
        updateData.total = existing.total + 1
        updateData.updatedAt = new Date()

        await tx.quote_share_counts.update({
          where: { quoteId },
          data: updateData,
        })
      } else {
        const initialData: Prisma.quote_share_countsUncheckedCreateInput = {
          quoteId,
          twitter: 0,
          facebook: 0,
          linkedin: 0,
          whatsapp: 0,
          telegram: 0,
          reddit: 0,
          copy: 0,
          native: 0,
          total: 1,
          updatedAt: new Date(),
        }
        const platformField = platform.toLowerCase() as keyof Omit<
          Prisma.quote_share_countsUncheckedCreateInput,
          'quoteId' | 'total' | 'updatedAt'
        >
        initialData[platformField] = 1

        await tx.quote_share_counts.create({
          data: initialData,
        })
      }
    })

    return NextResponse.json({ success: true, share })
  } catch (error) {
    console.error('Error tracking share:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const quoteId = searchParams.get('quoteId')

    if (!quoteId) {
      return NextResponse.json({ error: 'quoteId is required' }, { status: 400 })
    }

    const counts = await prisma.quote_share_counts.findUnique({
      where: { quoteId },
    })

    return NextResponse.json({ counts: counts || { quoteId, total: 0 } })
  } catch (error) {
    console.error('Error getting share counts:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
