import { NextRequest, NextResponse } from 'next/server'
import { verify } from 'otplib'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { decrypt } from '@/lib/crypto'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { token } = await request.json()

    if (!token || typeof token !== 'string') {
      return NextResponse.json(
        { error: 'Current 2FA token is required to disable 2FA' },
        { status: 400 }
      )
    }

    const dbUser = await prisma.users.findUnique({
      where: { id: user.id },
      select: { twoFactorEnabled: true, twoFactorSecret: true, twoFactorBackupCodes: true },
    })

    if (!dbUser?.twoFactorEnabled || !dbUser.twoFactorSecret) {
      return NextResponse.json({ error: '2FA is not enabled' }, { status: 400 })
    }

    // Re-authenticate the disable action with the current TOTP token, or an
    // unused backup code, before removing 2FA from the account.
    // Note: otplib's `verify()` is async (returns Promise<{ valid, delta }>),
    // so it must be awaited and its `.valid` field checked.
    const secret = decrypt(dbUser.twoFactorSecret)
    const totpResult = await verify({ token, secret })
    let isValid = totpResult.valid

    if (!isValid && dbUser.twoFactorBackupCodes) {
      try {
        const backupCodes: string[] = JSON.parse(decrypt(dbUser.twoFactorBackupCodes))
        isValid = backupCodes.includes(token.toUpperCase())
      } catch {
        // Malformed/undecryptable backup code payload — treat as no match.
      }
    }

    if (!isValid) {
      return NextResponse.json({ error: 'Invalid 2FA token' }, { status: 401 })
    }

    await prisma.users.update({
      where: { id: user.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
        twoFactorBackupCodes: null,
        twoFactorVerifiedAt: null,
      },
    })

    return NextResponse.json({ success: true, message: '2FA disabled successfully' })
  } catch (error) {
    console.error('2FA disable error:', error)
    return NextResponse.json({ error: 'Failed to disable 2FA' }, { status: 500 })
  }
}
