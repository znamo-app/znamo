import { createContext, useContext } from 'react'

import type { Locale } from '@/lib/i18n'
import type { Category, Theme } from '@/lib/preferences'
import type { Persona } from '@znamo/profile/avatar'
import type { UserRole } from '@znamo/profile/profile'

type AppStateContextValue = {
  // The color behind the character; null for the character's own.
  avatarColor: string | null
  category: Category | null
  isLoaded: boolean
  isOnboarded: boolean
  locale: Locale
  nickname: string
  persona: Persona | null
  role: UserRole | null
  submittedName: string
  theme: Theme
  setAvatar: (avatar: { color: string | null; persona: Persona }) => void
  setCategory: (category: Category) => void
  setLocale: (locale: Locale) => void
  setNickname: (nickname: string) => void
  setRole: (role: UserRole) => void
  setTheme: (theme: Theme) => void
  submitNickname: (nickname: string) => void
}

const AppStateContext = createContext<AppStateContextValue | null>(null)

function useAppState() {
  const context = useContext(AppStateContext)

  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider')
  }

  return context
}

export { AppStateContext, useAppState }
export type { AppStateContextValue }
