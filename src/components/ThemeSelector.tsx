'use client'

import { useState, useRef, useEffect } from 'react'
import { useThemeStore } from '@/store/theme'
import { themeList, type Theme } from '@/lib/themes/definitions'
import { Palette, Check, Sun, Moon, Monitor } from 'lucide-react'

function ThemeIcon({ type }: { type: Theme['type'] }) {
  switch (type) {
    case 'light':
      return <Sun className="w-3 h-3" />
    case 'dark':
      return <Moon className="w-3 h-3" />
    case 'system':
      return <Monitor className="w-3 h-3" />
  }
}

export function ThemeSelector() {
  const { themeId, setTheme } = useThemeStore()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const currentTheme = themeList.find(t => t.id === themeId) || themeList[0]

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg transition-colors
                   bg-[var(--background-tertiary)] hover:bg-[var(--border)]
                   text-[var(--foreground)] border border-[var(--border)]"
        aria-label="Select theme"
      >
        <Palette className="w-4 h-4" />
        <span className="hidden sm:inline text-sm">{currentTheme.name}</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 max-h-96 overflow-y-auto
                        rounded-lg shadow-xl z-50
                        bg-[var(--background-secondary)] border border-[var(--border)]">
          <div className="p-2">
            <div className="text-xs uppercase tracking-wider text-[var(--foreground-subtle)] px-2 py-1">
              Select Theme
            </div>
            
            {themeList.map((theme) => (
              <button
                key={theme.id}
                onClick={() => {
                  setTheme(theme.id)
                  setIsOpen(false)
                }}
                className={`w-full flex items-center gap-3 px-2 py-2 rounded-md text-left
                           transition-colors text-sm
                           ${themeId === theme.id 
                             ? 'bg-[var(--primary)] text-white' 
                             : 'hover:bg-[var(--background-tertiary)] text-[var(--foreground)]'
                           }`}
              >
                <div 
                  className="w-5 h-5 rounded border flex items-center justify-center"
                  style={{ 
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border 
                  }}
                >
                  <div 
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: theme.colors.primary }}
                  />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span>{theme.name}</span>
                    <ThemeIcon type={theme.type} />
                  </div>
                  <div className={`text-xs ${themeId === theme.id ? 'text-white/70' : 'text-[var(--foreground-subtle)]'}`}>
                    {theme.description}
                  </div>
                </div>

                {themeId === theme.id && (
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
