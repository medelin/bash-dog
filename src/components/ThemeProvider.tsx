'use client'

import { useEffect, useState } from 'react'
import { useThemeStore } from '@/store/theme'
import { themes, defaultTheme } from '@/lib/themes/definitions'

function generateCSSVariables(theme: typeof defaultTheme): string {
  const { colors } = theme
  return `
    --background: ${colors.background};
    --background-secondary: ${colors.backgroundSecondary};
    --background-tertiary: ${colors.backgroundTertiary};
    --foreground: ${colors.foreground};
    --foreground-muted: ${colors.foregroundMuted};
    --foreground-subtle: ${colors.foregroundSubtle};
    --primary: ${colors.primary};
    --primary-hover: ${colors.primaryHover};
    --secondary: ${colors.secondary};
    --success: ${colors.success};
    --warning: ${colors.warning};
    --error: ${colors.error};
    --info: ${colors.info};
    --border: ${colors.border};
    --border-hover: ${colors.borderHover};
    --input: ${colors.input};
    --input-focus: ${colors.inputFocus};
    --quote-background: ${colors.quoteBackground};
    --quote-border: ${colors.quoteBorder};
    --vote-up: ${colors.voteUp};
    --vote-down: ${colors.voteDown};
    --code-background: ${colors.codeBackground};
    --code-text: ${colors.codeText};
  `
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme, themeId } = useThemeStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    const currentTheme = themes[themeId] || defaultTheme
    const root = document.documentElement

    // Apply CSS variables
    const cssVars = generateCSSVariables(currentTheme)
    root.style.cssText = cssVars

    // Set data attribute for theme type
    root.setAttribute('data-theme', currentTheme.id)
    root.setAttribute('data-theme-type', currentTheme.type)

    // Handle system theme
    if (currentTheme.type === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      const handleChange = (e: MediaQueryListEvent | MediaQueryList) => {
        const systemTheme = e.matches ? themes['tokyonight'] : themes['catppuccin-latte']
        root.style.cssText = generateCSSVariables(systemTheme)
      }
      handleChange(mediaQuery)
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }
  }, [mounted, themeId, theme])

  // Prevent flash of unstyled content
  if (!mounted) {
    return (
      <div style={{ visibility: 'hidden' }}>
        {children}
      </div>
    )
  }

  return <>{children}</>
}
