import { NextRequest, NextResponse } from 'next/server'
import { generateSecret, generateURI } from 'otplib'
import QRCode from 'qrcode'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { encrypt } from '@/lib/crypto'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Generate TOTP secret
    const secret = generateSecret()
    
    // Generate OTP auth URL
    const otpauth = generateURI({
      secret: secret,
      label: user.email!,
      issuer: 'bash.dog',
    })

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(otpauth)

    // Store encrypted secret temporarily (not enabled yet)
    const encryptedSecret = encrypt(secret)

    // Update user with temporary 2FA secret
    await prisma.users.update({
      where: { id: user.id },
      data: {
        twoFactorSecret: encryptedSecret,
      },
    })

    return NextResponse.json({
      qrCode: qrCodeUrl,
      secret,
      message: 'Scan the QR code with your authenticator app',
    })
  } catch (error) {
    console.error('2FA setup error:', error)
    return NextResponse.json(
      { error: 'Failed to setup 2FA' },
      { status: 500 }
    )
  }
}
