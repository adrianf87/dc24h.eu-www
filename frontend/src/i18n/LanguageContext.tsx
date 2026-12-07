import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { enUS } from './en'
import { plPL } from './pl'
import type { Language, TranslationDictionary } from './types'

const STORAGE_KEY = 'dc24h_language'
const DEFAULT_LANGUAGE: Language = 'en-US'

const DICTIONARIES: Record<Language, TranslationDictionary> = {
  'en-US': enUS,
  'pl-PL': plPL,
}

interface LanguageContextValue {
  language: Language
  setLanguage: (lang: Language) => void
  t: TranslationDictionary
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined)

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'en-US' || saved === 'pl-PL') {
      return saved
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return DEFAULT_LANGUAGE
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // Ignore storage access errors
    }
  }, [language])

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage: setLanguageState,
      t: DICTIONARIES[language],
    }),
    [language]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return ctx
}
