import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Layers, Menu, Search, X } from 'lucide-react'
import { PROJECT_CATALOG } from '../data/projects'
import { useLanguage } from '../i18n/LanguageContext'
import { prefetchRoute } from '../lib/routePrefetch'
import { CommandPalette } from './CommandPalette'
import { LanguageDropdown } from './LanguageDropdown'
import { ThemeToggle } from './ThemeToggle'

export function Navbar() {
  const { language, t } = useLanguage()
  const { pathname } = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [projectMenuOpen, setProjectMenuOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const projectMenuRef = useRef<HTMLDivElement>(null)

  const isPl = language === 'pl-PL'
  const isProjectRoute = pathname === '/project' || pathname.startsWith('/project/')

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((prev) => !prev)
      }
      if (event.key === 'Escape') {
        setProjectMenuOpen(false)
      }
    }

    const onOutsideClick = (event: MouseEvent) => {
      if (
        projectMenuRef.current &&
        !projectMenuRef.current.contains(event.target as Node)
      ) {
        setProjectMenuOpen(false)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onOutsideClick)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onOutsideClick)
    }
  }, [])

  function closeAllMenus() {
    setMobileMenuOpen(false)
    setProjectMenuOpen(false)
  }

  const quickSearchLabel = isPl ? 'Szukaj...' : 'Quick search...'

  const projectSubItems = [
    {
      to: '/project',
      title: isPl ? 'Przegląd DC24H.EU' : 'DC24H.EU Platform',
      subtitle: isPl
        ? 'Architektura portalu, protokoły i plan rozwoju'
        : 'Portal architecture, protocols & roadmap',
      badge: 'CORE',
      icon: Layers,
    },
    ...PROJECT_CATALOG.map((entry) => ({
      to: `/project/${entry.slug}`,
      title: entry.title,
      subtitle: isPl ? entry.taglinePl : entry.taglineEn,
      badge: entry.badge,
      icon: entry.icon,
    })),
  ]

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link
            to="/"
            viewTransition
            className="brand-link"
            onClick={closeAllMenus}
            onMouseEnter={() => prefetchRoute('/')}
          >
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
            <NavLink
              to="/"
              end
              viewTransition
              onClick={closeAllMenus}
              onMouseEnter={() => prefetchRoute('/')}
              onFocus={() => prefetchRoute('/')}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {t.nav.home}
            </NavLink>

            <div className="nav-dropdown" ref={projectMenuRef}>
              <button
                type="button"
                className={`nav-link nav-dropdown-trigger ${
                  isProjectRoute || projectMenuOpen ? 'is-active' : ''
                }`}
                onClick={() => setProjectMenuOpen((prev) => !prev)}
                onMouseEnter={() => {
                  prefetchRoute('/project')
                  prefetchRoute('/project/dc24h.eu-high-starter')
                }}
                aria-haspopup="menu"
                aria-expanded={projectMenuOpen}
              >
                <span>{t.nav.project}</span>
                <ChevronDown
                  size={15}
                  className={`lang-chevron ${projectMenuOpen ? 'is-rotated' : ''}`}
                />
              </button>

              {projectMenuOpen && (
                <div className="nav-dropdown-menu" role="menu">
                  {projectSubItems.map((sub) => {
                    const Icon = sub.icon
                    const isSubActive = pathname === sub.to
                    return (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        viewTransition
                        role="menuitem"
                        onClick={closeAllMenus}
                        onMouseEnter={() => prefetchRoute(sub.to)}
                        className={`nav-dropdown-item ${isSubActive ? 'is-active' : ''}`}
                      >
                        <span className="nav-dropdown-icon">
                          <Icon size={17} />
                        </span>
                        <span className="nav-dropdown-body">
                          <span className="nav-dropdown-title-row">
                            <span className="nav-dropdown-title">{sub.title}</span>
                            <span className="nav-dropdown-badge">{sub.badge}</span>
                          </span>
                          <span className="nav-dropdown-sub">{sub.subtitle}</span>
                        </span>
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>

            <NavLink
              to="/forum"
              viewTransition
              onClick={closeAllMenus}
              onMouseEnter={() => prefetchRoute('/forum')}
              onFocus={() => prefetchRoute('/forum')}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {t.nav.forum}
            </NavLink>
            <NavLink
              to="/download"
              viewTransition
              onClick={closeAllMenus}
              onMouseEnter={() => prefetchRoute('/download')}
              onFocus={() => prefetchRoute('/download')}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {t.nav.download}
            </NavLink>
            <NavLink
              to="/contact"
              viewTransition
              onClick={closeAllMenus}
              onMouseEnter={() => prefetchRoute('/contact')}
              onFocus={() => prefetchRoute('/contact')}
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              {t.nav.contact}
            </NavLink>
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
              <NavLink
                to="/"
                end
                viewTransition
                onClick={closeAllMenus}
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
              >
                {t.nav.home}
              </NavLink>

              <div className="mobile-sub-group">
                <div className="mobile-sub-heading">{t.nav.project}</div>
                {projectSubItems.map((sub) => (
                  <NavLink
                    key={sub.to}
                    to={sub.to}
                    end
                    viewTransition
                    onClick={closeAllMenus}
                    className={({ isActive }) =>
                      `mobile-nav-link mobile-sub-link ${isActive ? 'is-active' : ''}`
                    }
                  >
                    <span>{sub.title}</span>
                    <span className="nav-dropdown-badge">{sub.badge}</span>
                  </NavLink>
                ))}
              </div>

              <NavLink
                to="/forum"
                viewTransition
                onClick={closeAllMenus}
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
              >
                {t.nav.forum}
              </NavLink>
              <NavLink
                to="/download"
                viewTransition
                onClick={closeAllMenus}
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
              >
                {t.nav.download}
              </NavLink>
              <NavLink
                to="/contact"
                viewTransition
                onClick={closeAllMenus}
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}
              >
                {t.nav.contact}
              </NavLink>
            </div>
          </nav>
        )}
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  )
}
