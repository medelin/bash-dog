'use client'

import { useState, useRef, useEffect } from 'react'
import { Globe, Check, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'

const languages = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'pl', name: 'Polski', flag: '🇵🇱' },
]

export function LanguageSelector() {
  const router = useRouter()
  const locale = useLocale()
  const [currentLang, setCurrentLang] = useState(locale)
  const [isOpen, setIsOpen] = useState(false)
  const [isChanging, setIsChanging] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setCurrentLang(locale)
  }, [locale])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLanguageChange = async (langCode: string) => {
    if (langCode === currentLang) {
      setIsOpen(false)
      return
    }

    setIsChanging(true)
    setIsOpen(false)

    // Set cookie
    document.cookie = `locale=${langCode};path=/;max-age=31536000;SameSite=Lax`

    setCurrentLang(langCode)

    // Reload to apply changes
    router.refresh()
    setIsChanging(false)
  }

  const current = languages.find(l => l.code === currentLang) || languages[0]

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isChanging}
        className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors
                   bg-[var(--background-tertiary)] hover:bg-[var(--border)]
                   text-[var(--foreground)] border border-[var(--border)]
                   disabled:opacity-50"
        aria-label="Select language"
      >
        {isChanging ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Globe className="w-4 h-4" />
        )}
        <span className="hidden sm:inline text-sm">{current.flag}</span>
      </button>

      {isOpen && !isChanging && (
        <div className="absolute right-0 mt-2 w-40
                        rounded-lg shadow-xl z-50
                        bg-[var(--background-secondary)] border border-[var(--border)]">
          <div className="p-2">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`w-full flex items-center gap-3 px-2 py-2 rounded-md text-left
                           transition-colors text-sm
                           ${currentLang === lang.code 
                             ? 'bg-[var(--primary)] text-white' 
                             : 'hover:bg-[var(--background-tertiary)] text-[var(--foreground)]'
                           }`}
              >
                <span className="text-lg">{lang.flag}</span>
                <span className="flex-1">{lang.name}</span>
                {currentLang === lang.code && (
                  <Check className="w-4 h-4" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
