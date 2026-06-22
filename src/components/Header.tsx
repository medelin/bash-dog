'use client'

import Link from 'next/link'
import { Dog, Menu, X, Terminal, Search, Swords } from 'lucide-react'
import { useState } from 'react'
import { ThemeSelector } from './ThemeSelector'
import { LanguageSelector } from './LanguageSelector'
import { AuthButton } from './AuthButton'
import { MobileAuthButton } from './MobileAuthButton'
import { useTranslations } from 'next-intl'

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const t = useTranslations()

  const navigation = [
    { name: t('nav.latest'), href: '/' },
    { name: t('nav.top'), href: '/top' },
    { name: t('nav.battle'), href: '/battle', icon: Swords },
    { name: t('nav.random'), href: '/random' },
    { name: t('nav.archive'), href: '/archive' },
    { name: t('nav.search'), href: '/search', icon: Search },
    { name: t('nav.submit'), href: '/submit' },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--background)]/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <Dog className="w-8 h-8 text-[var(--primary)] transition-transform group-hover:scale-110" />
              <Terminal className="w-3 h-3 text-[var(--secondary)] absolute -bottom-1 -right-1" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl text-[var(--foreground)] leading-none">
                bash<span className="text-[var(--primary)]">.dog</span>
              </span>
              <span className="text-[0.65rem] text-[var(--foreground-subtle)] leading-none">
                {t('home.subtitle')}
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="px-3 py-2 text-sm font-medium text-[var(--foreground-muted)] 
                         hover:text-[var(--foreground)] hover:bg-[var(--background-tertiary)]
                         rounded-lg transition-colors flex items-center gap-1.5"
              >
                {item.icon && <item.icon className="w-4 h-4" />}
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSelector />
            <ThemeSelector />
            <AuthButton />

            <button
              type="button"
              className="md:hidden p-2 text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-[var(--border)] animate-slide-up">
            <nav className="flex flex-col gap-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="px-3 py-2 text-sm font-medium text-[var(--foreground-muted)] 
                           hover:text-[var(--foreground)] hover:bg-[var(--background-tertiary)]
                           rounded-lg transition-colors flex items-center gap-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.icon && <item.icon className="w-4 h-4" />}
                  {item.name}
                </Link>
              ))}
              <div className="border-t border-[var(--border)] mt-2 pt-2">
                <MobileAuthButton onClick={() => setMobileMenuOpen(false)} />
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
