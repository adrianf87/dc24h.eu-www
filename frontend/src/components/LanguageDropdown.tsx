import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { SUPPORTED_LANGUAGES } from '../i18n/types'
import type { Language } from '../i18n/types'
import { CountryFlag } from './Flags'

export function LanguageDropdown() {
  const { language, setLanguage, t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const currentOption =
    SUPPORTED_LANGUAGES.find((item) => item.code === language) ?? SUPPORTED_LANGUAGES[0]

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  function handleSelect(code: Language) {
    setLanguage(code)
    setIsOpen(false)
  }

  return (
    <div className="lang-dropdown" ref={containerRef}>
      <button
        type="button"
        className={`lang-trigger ${isOpen ? 'is-open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={t.nav.languageLabel}
      >
        <CountryFlag language={currentOption.code} />
        <span className="lang-trigger-code">{currentOption.shortLabel}</span>
        <ChevronDown size={15} className={`lang-chevron ${isOpen ? 'is-rotated' : ''}`} />
      </button>

      {isOpen && (
        <ul className="lang-menu" role="listbox" aria-label={t.nav.languageLabel}>
          {SUPPORTED_LANGUAGES.map((option) => {
            const isActive = option.code === language
            return (
              <li key={option.code} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  className={`lang-option ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleSelect(option.code)}
                >
                  <span className="lang-option-left">
                    <CountryFlag language={option.code} />
                    <span className="lang-option-text">
                      <span className="lang-option-native">{option.nativeName}</span>
                      <span className="lang-option-sub">{option.englishName}</span>
                    </span>
                  </span>
                  {isActive && <Check size={16} className="lang-check" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
