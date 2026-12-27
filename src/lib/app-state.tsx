import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { detectLocale, i18n, type Locale } from '@/lib/i18n'
import type { Category, Theme } from '@/lib/preferences'
import type { Persona } from '@znamo/profile/avatar'
import type { UserRole } from '@znamo/profile/profile'
import { AppStateContext } from '@/lib/use-app-state'

// The theme to start with: the one index.html already applied (main passes
// the profile's in the address), else the system's.
function detectTheme(): Theme {
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
    return 'dark'
  }
  if (typeof window === 'undefined' || !window.matchMedia) {
    return 'light'
  }
  if (new URLSearchParams(window.location.search).get('theme') === 'light') {
    return 'light'
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function AppStateProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => detectLocale())
  const [nickname, setNicknameState] = useState('')
  const [submittedName, setSubmittedName] = useState('')
  const [category, setCategoryState] = useState<Category | null>(null)
  const [role, setRoleState] = useState<UserRole | null>(null)
  const [persona, setPersonaState] = useState<Persona | null>(null)
  const [avatarColor, setAvatarColorState] = useState<string | null>(null)
  const colorTimer = useRef<number | undefined>(undefined)
  const [theme, setThemeState] = useState<Theme>(() => detectTheme())
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    let isMounted = true

    window.preferences
      .get()
      .then((preferences) => {
        if (!isMounted) {
          return
        }

        const nextLocale = preferences.locale || detectLocale()

        setLocaleState(nextLocale)
        void i18n.changeLanguage(nextLocale)
        setNicknameState(preferences.nickname ?? '')
        setSubmittedName(preferences.nickname ?? '')
        setCategoryState(preferences.category ?? null)
        setRoleState(preferences.role ?? null)
        setPersonaState(preferences.persona ?? null)
        setAvatarColorState(preferences.avatarColor || null)
        setThemeState(preferences.theme ?? detectTheme())
        setIsLoaded(true)
      })
      .catch(() => {
        if (!isMounted) {
          return
        }

        setIsLoaded(true)
      })

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!isLoaded) {
      return
    }

    void window.preferences.set({ locale })
  }, [isLoaded, locale])

  // Before paint, so a frame is never drawn in the other theme.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  function setLocale(nextLocale: Locale) {
    setLocaleState(nextLocale)
    void i18n.changeLanguage(nextLocale)
  }

  function setNickname(nextNickname: string) {
    setNicknameState(nextNickname)
  }

  function submitNickname(nextNickname: string) {
    setSubmittedName(nextNickname)
    setNicknameState(nextNickname)
    void window.preferences.set({
      locale,
      nickname: nextNickname,
    })
  }

  function setCategory(nextCategory: Category) {
    setCategoryState(nextCategory)
    void window.preferences.set({
      category: nextCategory,
      locale,
      nickname: submittedName,
      role: role ?? undefined,
    })
  }

  function setRole(nextRole: UserRole) {
    setRoleState(nextRole)
    void window.preferences.set({
      locale,
      nickname: submittedName,
      role: nextRole,
    })
  }

  function setAvatar(next: { color: string | null; persona: Persona }) {
    if (next.persona !== persona) {
      setPersonaState(next.persona)
      void window.preferences.set({ locale, nickname: submittedName, persona: next.persona })
    }
    if (next.color !== avatarColor) {
      setAvatarColorState(next.color)
      // The system's color picker reports every color on the way: only the one
      // it rests on is saved.
      window.clearTimeout(colorTimer.current)
      colorTimer.current = window.setTimeout(() => void window.preferences.set({ avatarColor: next.color ?? '' }), 200)
    }
  }

  function setTheme(nextTheme: Theme) {
    setThemeState(nextTheme)
    void window.preferences.set({ locale, theme: nextTheme })
  }


  const value = {
    avatarColor,
    category,
    isLoaded,
    isOnboarded: Boolean(submittedName && persona && role),
    locale,
    nickname,
    persona,
    role,
    submittedName,
    theme,
    setAvatar,
    setCategory,
    setLocale,
    setNickname,
    setRole,
    setTheme,
    submitNickname,
  }

  return (
    <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
  )
}

export { AppStateProvider }
