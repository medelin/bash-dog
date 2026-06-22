import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { themes, defaultTheme, type Theme } from '@/lib/themes/definitions'

interface ThemeState {
  themeId: string
  theme: Theme
  setTheme: (themeId: string) => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      themeId: defaultTheme.id,
      theme: defaultTheme,
      setTheme: (themeId: string) => {
        const theme = themes[themeId] || defaultTheme
        set({ themeId, theme })
      },
    }),
    {
      name: 'bash-dog-theme',
    }
  )
)
