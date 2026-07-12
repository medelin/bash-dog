import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/**
 * Only allow same-site relative redirects. Rejects protocol-relative
 * (`//evil.com`), backslash (`\evil.com`), and userinfo (`@evil.com` /
 * `/@evil.com`) tricks that browsers or proxies can coerce into an
 * off-site redirect.
 */
function safeNext(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return '/'
  if (next.includes('\\') || next.includes('@')) return '/'
  return next
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeNext(searchParams.get('next'))

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
