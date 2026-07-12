import { NextRequest, NextResponse } from 'next/server'
import { verify } from 'otplib'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { decrypt, encrypt } from '@/lib/crypto'
import crypto from 'crypto'

function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = []
  for (let i = 0; i < count; i++) {
    codes.push(crypto.randomBytes(4).toString('hex').toUpperCase())
  }
  return codes
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { token } = await request.json()

    if (!token || token.length !== 6) {
      return NextResponse.json(
        { error: 'Invalid token format' },
        { status: 400 }
      )
    }

    // Get user's 2FA secret
    const dbUser = await prisma.users.findUnique({
      where: { id: user.id },
      select: { twoFactorSecret: true },
    })

    if (!dbUser?.twoFactorSecret) {
      return NextResponse.json(
        { error: '2FA not setup' },
        { status: 400 }
      )
    }

    // Decrypt secret
    const secret = decrypt(dbUser.twoFactorSecret)

    // Verify token. otplib's verify() is ASYNC (returns Promise<{ valid, delta }>).
    // It must be awaited and its `.valid` checked — otherwise the truthy Promise
    // makes every token pass, silently bypassing 2FA enrollment.
    const result = await verify({ token, secret })

    if (!result.valid) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 400 }
      )
    }

    // Generate backup codes
    const backupCodes = generateBackupCodes(10)
    const encryptedBackupCodes = encrypt(JSON.stringify(backupCodes))

    // Enable 2FA
    await prisma.users.update({
      where: { id: user.id },
      data: {
        twoFactorEnabled: true,
        twoFactorBackupCodes: encryptedBackupCodes,
        twoFactorVerifiedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      backupCodes,
      message: '2FA enabled successfully. Save your backup codes!',
    })
  } catch (error) {
    console.error('2FA verify error:', error)
    return NextResponse.json(
      { error: 'Failed to verify 2FA' },
      { status: 500 }
    )
  }
}
