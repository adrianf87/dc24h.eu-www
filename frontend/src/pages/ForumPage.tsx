import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Eye, MessageSquare, Pin, Plus, Search, X } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { createForumThread, fetchForumThreads } from '../services/api'

type ForumCategory = 'all' | 'announcements' | 'support' | 'clients' | 'general'
type ThreadCategory = Exclude<ForumCategory, 'all'>

interface DisplayThread {
  id: string
  category: ThreadCategory
  pinned?: boolean
  title: string
  excerpt: string
  author: string
  role: string
  replies: number
  views: number
  lastActivity: string
}

function formatIsoDate(iso: string, locale: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function ForumPage() {
  const { language, t } = useLanguage()
  const [selectedCategory, setSelectedCategory] = useState<ForumCategory>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [liveThreads, setLiveThreads] = useState<DisplayThread[] | null>(null)
  const [customThreads, setCustomThreads] = useState<DisplayThread[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [draftAuthor, setDraftAuthor] = useState('')
  const [draftTitle, setDraftTitle] = useState('')
  const [draftCategory, setDraftCategory] = useState<ThreadCategory>('general')
  const [draftBody, setDraftBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void fetchForumThreads().then((result) => {
      if (!active) return
      if (result.ok && result.data) {
        setLiveThreads(
          result.data.threads.map((item) => ({
            id: String(item.id),
            category: item.category,
            pinned: item.pinned,
            title: item.title,
            excerpt: item.excerpt,
            author: item.author,
            role: item.role,
            replies: item.replies,
            views: item.views,
            lastActivity: formatIsoDate(item.updatedAt, language),
          }))
        )
      }
    })
    return () => {
      active = false
    }
  }, [language])

  const allThreads = useMemo<DisplayThread[]>(() => {
    if (liveThreads !== null) {
      return liveThreads
    }
    return [...customThreads, ...t.forum.threads]
  }, [customThreads, liveThreads, t.forum.threads])

  const filteredThreads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return allThreads.filter((thread) => {
      const matchesCategory =
        selectedCategory === 'all' || thread.category === selectedCategory
      const matchesQuery =
        !q ||
        thread.title.toLowerCase().includes(q) ||
        thread.excerpt.toLowerCase().includes(q) ||
        thread.author.toLowerCase().includes(q)
      return matchesCategory && matchesQuery
    })
  }, [allThreads, searchQuery, selectedCategory])

  const categoryTabs: Array<{ id: ForumCategory; label: string }> = [
    { id: 'all', label: t.forum.categories.all },
    { id: 'announcements', label: t.forum.categories.announcements },
    { id: 'support', label: t.forum.categories.support },
    { id: 'clients', label: t.forum.categories.clients },
    { id: 'general', label: t.forum.categories.general },
  ]

  async function handleCreateTopic(event: FormEvent) {
    event.preventDefault()
    if (!draftTitle.trim() || !draftBody.trim()) return

    setSubmitting(true)
    setFormError(null)

    const result = await createForumThread({
      title: draftTitle.trim(),
      category: draftCategory,
      body: draftBody.trim(),
      author: draftAuthor.trim() || undefined,
    })

    setSubmitting(false)

    if (result.ok && result.data) {
      const created = result.data.thread
      const mapped: DisplayThread = {
        id: String(created.id),
        category: created.category,
        pinned: created.pinned,
        title: created.title,
        excerpt: created.excerpt,
        author: created.author,
        role: created.role,
        replies: created.replies,
        views: created.views,
        lastActivity: formatIsoDate(created.updatedAt, language),
      }
      setLiveThreads((prev) => (prev ? [mapped, ...prev] : [mapped]))
      setDraftAuthor('')
      setDraftTitle('')
      setDraftBody('')
      setDraftCategory('general')
      setModalOpen(false)
      setNotice(
        language === 'pl-PL'
          ? 'Nowy temat został opublikowany i zapisany w bazie danych.'
          : 'Your new topic has been published and saved to the database.'
      )
      return
    }

    if (result.offline) {
      const fallbackThread: DisplayThread = {
        id: `local-${Date.now()}`,
        category: draftCategory,
        title: draftTitle.trim(),
        excerpt: draftBody.trim(),
        author: draftAuthor.trim() || 'Guest',
        role: 'Preview',
        replies: 0,
        views: 1,
        lastActivity: 'Just now',
      }
      setCustomThreads((prev) => [fallbackThread, ...prev])
      setDraftAuthor('')
      setDraftTitle('')
      setDraftBody('')
      setDraftCategory('general')
      setModalOpen(false)
      setNotice(t.forum.modalSubmittedMessage)
      return
    }

    setFormError(result.error || 'Failed to publish topic')
  }

  return (
    <div className="page-stack">
      <section className="page-hero">
        <div className="container">
          <span className="page-badge">{t.forum.badge}</span>
          <h1 className="page-title">{t.forum.title}</h1>
          <p className="page-subtitle">{t.forum.subtitle}</p>
        </div>
      </section>

      <section className="content-section">
        <div className="container forum-layout">
          {notice && (
            <div className="alert-banner is-success" role="status">
              <span>{notice}</span>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setNotice(null)}
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          )}

          <div className="forum-toolbar">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.forum.searchPlaceholder}
                className="text-input search-input"
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setFormError(null)
                setModalOpen(true)
              }}
            >
              <Plus size={17} />
              <span>{t.forum.newTopicButton}</span>
            </button>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Forum categories">
            {categoryTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === tab.id}
                className={`filter-pill ${selectedCategory === tab.id ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="thread-list">
            {filteredThreads.length === 0 ? (
              <div className="surface-card empty-state">{t.forum.noResults}</div>
            ) : (
              filteredThreads.map((thread) => (
                <article key={thread.id} className="surface-card thread-card">
                  <div className="thread-main">
                    <div className="thread-badges">
                      {thread.pinned && (
                        <span className="tag tag-accent">
                          <Pin size={12} />
                          {t.forum.pinnedLabel}
                        </span>
                      )}
                      <span className="tag tag-muted">
                        {t.forum.categories[thread.category]}
                      </span>
                    </div>
                    <h2 className="thread-title">{thread.title}</h2>
                    <p className="thread-excerpt">{thread.excerpt}</p>
                    <div className="thread-meta">
                      <span>
                        {t.forum.byLabel} <strong>{thread.author}</strong> ({thread.role})
                      </span>
                      <span>•</span>
                      <span>
                        {t.forum.lastActivityLabel}: {thread.lastActivity}
                      </span>
                    </div>
                  </div>
                  <div className="thread-stats">
                    <div className="thread-stat">
                      <MessageSquare size={15} />
                      <span>
                        <strong>{thread.replies}</strong> {t.forum.repliesLabel}
                      </span>
                    </div>
                    <div className="thread-stat">
                      <Eye size={15} />
                      <span>
                        <strong>{thread.views}</strong> {t.forum.viewsLabel}
                      </span>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {modalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-topic-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 id="new-topic-modal-title">{t.forum.modalTitle}</h2>
                <p className="modal-desc">{t.forum.modalDescription}</p>
              </div>
              <button
                type="button"
                className="icon-close-btn"
                onClick={() => setModalOpen(false)}
                aria-label={t.forum.modalCancel}
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="alert-banner is-error" role="alert">
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTopic} className="form-stack">
              <label className="field-label">
                <span>{language === 'pl-PL' ? 'Nick / Autor' : 'Nickname / Author'}</span>
                <input
                  type="text"
                  value={draftAuthor}
                  onChange={(e) => setDraftAuthor(e.target.value)}
                  placeholder="DC_User"
                  maxLength={40}
                  className="text-input"
                />
              </label>

              <label className="field-label">
                <span>{t.forum.modalTopicTitle}</span>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={140}
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="text-input"
                />
              </label>

              <label className="field-label">
                <span>{t.forum.modalCategory}</span>
                <select
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value as ThreadCategory)}
                  className="text-input"
                >
                  <option value="general">{t.forum.categories.general}</option>
                  <option value="support">{t.forum.categories.support}</option>
                  <option value="clients">{t.forum.categories.clients}</option>
                  <option value="announcements">{t.forum.categories.announcements}</option>
                </select>
              </label>

              <label className="field-label">
                <span>{t.forum.modalBody}</span>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  maxLength={4000}
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                  className="text-input textarea-input"
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  {t.forum.modalCancel}
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {t.forum.modalSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
