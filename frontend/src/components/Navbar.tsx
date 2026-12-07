import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Search, X } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { CommandPalette } from './CommandPalette'
import { LanguageDropdown } from './LanguageDropdown'
import { ThemeToggle } from './ThemeToggle'

export function Navbar() {
  const { language, t } = useLanguage()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((prev) => !prev)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/project', label: t.nav.project, end: false },
    { to: '/forum', label: t.nav.forum, end: false },
    { to: '/download', label: t.nav.download, end: false },
    { to: '/contact', label: t.nav.contact, end: false },
  ]

  function closeMobileMenu() {
    setMobileMenuOpen(false)
  }

  const quickSearchLabel = language === 'pl-PL' ? 'Szukaj...' : 'Quick search...'

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link" onClick={closeMobileMenu}>
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 64 64" width="38" height="38" fill="none">
                <rect width="64" height="64" rx="15" fill="#0B1220" />
                <rect x="2" y="2" width="60" height="60" rx="13" stroke="#1E3A5F" strokeWidth="2.5" />
                <path
                  d="M32 14L48 23V41L32 50L16 41V23L32 14Z"
                  stroke="#38BDF8"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <circle cx="32" cy="32" r="6" fill="#22D3EE" />
                <circle cx="32" cy="14" r="3.5" fill="#34D399" />
                <circle cx="48" cy="41" r="3.5" fill="#38BDF8" />
                <circle cx="16" cy="41" r="3.5" fill="#38BDF8" />
                <path
                  d="M32 20V26M37 35L44 39M27 35L20 39"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-name">{t.meta.siteName}</span>
              <span className="brand-tagline">{t.meta.tagline}</span>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="cmd-trigger"
              onClick={() => setPaletteOpen(true)}
              aria-label={quickSearchLabel}
              title={`${quickSearchLabel} (Ctrl+K)`}
            >
              <Search size={15} />
              <span className="cmd-trigger-text">{quickSearchLabel}</span>
              <kbd className="cmd-kbd">Ctrl K</kbd>
            </button>
            <ThemeToggle />
            <LanguageDropdown />
            <button
              type="button"
              className="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="mobile-nav" aria-label="Mobile navigation">
            <div className="container mobile-nav-inner">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeMobileMenu}
                  className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  )
}
