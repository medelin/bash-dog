import { getRequestConfig } from 'next-intl/server'
import { cookies } from 'next/headers'

export const locales = ['en', 'pl'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'en'

export default getRequestConfig(async () => {
  let locale: Locale = defaultLocale

  try {
    const cookieStore = await cookies()
    const localeCookie = cookieStore.get('locale')?.value
    if (localeCookie && locales.includes(localeCookie as Locale)) {
      locale = localeCookie as Locale
    }
  } catch {
    // Ignore
  }

  return {
    locale,
    messages: (await import(`../locales/${locale}/common.json`)).default
  }
})
