import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Copy,
  Cpu,
  Download,
  Globe,
  Home,
  Layers,
  Mail,
  MessageSquare,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { fetchForumThreads } from '../services/api'
import { useTheme } from '../theme/ThemeContext'
import { useToast } from './ToastContext'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

interface CommandItem {
  id: string
  group: 'nav' | 'actions' | 'threads'
  label: string
  hint?: string
  icon: typeof Home
  action: () => void
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { language, setLanguage, t } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const threadsQuery = useQuery({
    queryKey: ['forum-threads-palette'],
    queryFn: () => fetchForumThreads({ sort: 'latest' }),
    enabled: open,
    staleTime: 30_000,
  })

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  const isPl = language === 'pl-PL'

  const items = useMemo<CommandItem[]>(() => {
    const go = (path: string) => () => {
      navigate(path)
      onClose()
    }

    const copyHub = (address: string) => async () => {
      try {
        await navigator.clipboard.writeText(address)
        notify(isPl ? `Skopiowano ${address}` : `Copied ${address}`, 'success')
      } catch {
        notify(address, 'info')
      }
      onClose()
    }

    const navCommands: CommandItem[] = [
      { id: 'nav-home', group: 'nav', label: t.nav.home, hint: '/', icon: Home, action: go('/') },
      {
        id: 'nav-project',
        group: 'nav',
        label: t.nav.project,
        hint: '/project',
        icon: Layers,
        action: go('/project'),
      },
      {
        id: 'nav-high-starter',
        group: 'nav',
        label: 'dc24h.eu-high-starter (C++20 ADC/ADCS Hub)',
        hint: '/project/dc24h.eu-high-starter',
        icon: Cpu,
        action: go('/project/dc24h.eu-high-starter'),
      },
      {
        id: 'nav-forum',
        group: 'nav',
        label: t.nav.forum,
        hint: '/forum',
        icon: MessageSquare,
        action: go('/forum'),
      },
      {
        id: 'nav-download',
        group: 'nav',
        label: t.nav.download,
        hint: '/download',
        icon: Download,
        action: go('/download'),
      },
      {
        id: 'nav-contact',
        group: 'nav',
        label: t.nav.contact,
        hint: '/contact',
        icon: Mail,
        action: go('/contact'),
      },
    ]

    const actionCommands: CommandItem[] = [
      {
        id: 'copy-adcs',
        group: 'actions',
        label: isPl ? 'Kopiuj adres huba ADCS (TLS)' : 'Copy ADCS Hub Address (TLS)',
        hint: 'adcs://hub.dc24h.eu:2780',
        icon: Copy,
        action: () => void copyHub('adcs://hub.dc24h.eu:2780')(),
      },
      {
        id: 'copy-nmdc',
        group: 'actions',
        label: isPl ? 'Kopiuj klasyczny adres NMDC' : 'Copy Classic NMDC Address',
        hint: 'dchub://hub.dc24h.eu:411',
        icon: Copy,
        action: () => void copyHub('dchub://hub.dc24h.eu:411')(),
      },
      {
        id: 'toggle-theme',
        group: 'actions',
        label: theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark,
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          toggleTheme()
          onClose()
        },
      },
      {
        id: 'switch-lang',
        group: 'actions',
        label: isPl ? 'Switch language to English (US)' : 'Zmień język na Polski (PL)',
        icon: Globe,
        action: () => {
          setLanguage(isPl ? 'en-US' : 'pl-PL')
          onClose()
        },
      },
    ]

    const threadCommands: CommandItem[] = (threadsQuery.data ?? []).slice(0, 6).map((thread) => ({
      id: `thread-${thread.id}`,
      group: 'threads',
      label: thread.title,
      hint: `${thread.author} • ${thread.replies} ${t.forum.repliesLabel}`,
      icon: MessageSquare,
      action: go(`/forum/${thread.id}`),
    }))

    return [...navCommands, ...actionCommands, ...threadCommands]
  }, [isPl, navigate, notify, onClose, setLanguage, t, theme, threadsQuery.data, toggleTheme])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || (item.hint && item.hint.toLowerCase().includes(q))
    )
  }, [items, query])

  if (!open) return null

  const groups: Array<{ key: CommandItem['group']; title: string }> = [
    { key: 'nav', title: isPl ? 'Nawigacja' : 'Navigation' },
    { key: 'actions', title: isPl ? 'Szybkie akcje' : 'Quick Actions' },
    { key: 'threads', title: isPl ? 'Wątki na Forum' : 'Forum Threads' },
  ]

  return (
    <div
      className="modal-backdrop palette-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isPl ? 'Szybkie wyszukiwanie' : 'Quick command palette'}
      onClick={onClose}
    >
      <div className="palette-panel" onClick={(e) => e.stopPropagation()}>
        <div className="palette-input-row">
          <Search size={18} className="palette-search-icon" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isPl
                ? 'Szukaj podstron, komend lub wątków forum...'
                : 'Search pages, actions, or forum topics...'
            }
            className="palette-input"
          />
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="palette-results">
          {filtered.length === 0 ? (
            <div className="palette-empty">
              {isPl ? 'Brak pasujących wyników.' : 'No matching commands or topics.'}
            </div>
          ) : (
            groups.map((group) => {
              const groupItems = filtered.filter((item) => item.group === group.key)
              if (groupItems.length === 0) return null
              return (
                <div key={group.key} className="palette-group">
                  <div className="palette-group-title">{group.title}</div>
                  {groupItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="palette-item"
                        onClick={item.action}
                      >
                        <span className="palette-item-left">
                          <Icon size={16} className="palette-item-icon" />
                          <span className="palette-item-label">{item.label}</span>
                        </span>
                        <span className="palette-item-right">
                          {item.hint && <span className="palette-item-hint">{item.hint}</span>}
                          <ArrowRight size={14} className="palette-item-arrow" />
                        </span>
                      </button>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>

        <div className="palette-footer">
          <span>ESC {isPl ? 'aby zamknąć' : 'to close'}</span>
          <span>DC24H.EU Quick Command</span>
        </div>
      </div>
    </div>
  )
}
