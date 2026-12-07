import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Eye,
  MessageSquare,
  Pin,
  Plus,
  Search,
  ThumbsUp,
  X,
} from 'lucide-react'
import { useToast } from '../components/ToastContext'
import { usePageMeta } from '../hooks/usePageMeta'
import { useLanguage } from '../i18n/LanguageContext'
import { createForumThread, fetchForumThreads, likeForumThread } from '../services/api'
import type { ForumSort } from '../services/api'

type ForumCategory = 'all' | 'announcements' | 'support' | 'clients' | 'general'
type ThreadCategory = Exclude<ForumCategory, 'all'>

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
  const { notify } = useToast()
  const queryClient = useQueryClient()
  const isPl = language === 'pl-PL'
  usePageMeta(t.nav.forum, t.forum.subtitle)

  const [selectedCategory, setSelectedCategory] = useState<ForumCategory>('all')
  const [sortBy, setSortBy] = useState<ForumSort>('latest')
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [draftAuthor, setDraftAuthor] = useState('')
  const [draftTitle, setDraftTitle] = useState('')
  const [draftCategory, setDraftCategory] = useState<ThreadCategory>('general')
  const [draftBody, setDraftBody] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [likedIds, setLikedIds] = useState<number[]>([])

  const threadsQuery = useQuery({
    queryKey: ['forum-threads', selectedCategory, sortBy],
    queryFn: () =>
      fetchForumThreads({
        category: selectedCategory,
        sort: sortBy,
      }),
    staleTime: 15_000,
  })

  const createMutation = useMutation({
    mutationFn: createForumThread,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['forum-threads'] })
      void queryClient.invalidateQueries({ queryKey: ['platform-status'] })
      setDraftAuthor('')
      setDraftTitle('')
      setDraftBody('')
      setDraftCategory('general')
      setFormError(null)
      setModalOpen(false)
      notify(
        isPl
          ? 'Nowy temat został opublikowany w bazie MariaDB.'
          : 'Your new topic has been published to MariaDB.',
        'success'
      )
    },
    onError: (err: Error) => {
      setFormError(err.message)
    },
  })

  const likeMutation = useMutation({
    mutationFn: likeForumThread,
    onSuccess: (data) => {
      setLikedIds((prev) => (prev.includes(data.id) ? prev : [...prev, data.id]))
      void queryClient.invalidateQueries({ queryKey: ['forum-threads'] })
    },
  })

  const filteredThreads = useMemo(() => {
    const list = threadsQuery.data ?? []
    const q = searchQuery.trim().toLowerCase()
    if (!q) return list
    return list.filter(
      (thread) =>
        thread.title.toLowerCase().includes(q) ||
        thread.excerpt.toLowerCase().includes(q) ||
        thread.author.toLowerCase().includes(q)
    )
  }, [searchQuery, threadsQuery.data])

  const categoryTabs: Array<{ id: ForumCategory; label: string }> = [
    { id: 'all', label: t.forum.categories.all },
    { id: 'announcements', label: t.forum.categories.announcements },
    { id: 'support', label: t.forum.categories.support },
    { id: 'clients', label: t.forum.categories.clients },
    { id: 'general', label: t.forum.categories.general },
  ]

  const sortOptions: Array<{ id: ForumSort; label: string }> = [
    { id: 'latest', label: isPl ? 'Najnowsze' : 'Latest' },
    { id: 'popular', label: isPl ? 'Popularne' : 'Popular' },
    { id: 'replies', label: isPl ? 'Najwięcej odpowiedzi' : 'Most Replies' },
    { id: 'views', label: isPl ? 'Najwięcej odsłon' : 'Most Viewed' },
  ]

  function handleCreateTopic(event: FormEvent) {
    event.preventDefault()
    if (!draftTitle.trim() || !draftBody.trim()) return
    setFormError(null)
    createMutation.mutate({
      title: draftTitle.trim(),
      category: draftCategory,
      body: draftBody.trim(),
      author: draftAuthor.trim() || undefined,
    })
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

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ForumSort)}
              className="text-input sort-select"
              aria-label={isPl ? 'Sortuj wątki' : 'Sort threads'}
            >
              {sortOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>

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
            {threadsQuery.isLoading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="surface-card skeleton-card" aria-hidden="true">
                  <div className="skeleton-line short" />
                  <div className="skeleton-line title" />
                  <div className="skeleton-line body" />
                </div>
              ))
            ) : threadsQuery.isError ? (
              <div className="surface-card empty-state">
                {isPl
                  ? 'Nie udało się pobrać wątków z serwera API.'
                  : 'Unable to load forum threads from the API.'}
              </div>
            ) : filteredThreads.length === 0 ? (
              <div className="surface-card empty-state">{t.forum.noResults}</div>
            ) : (
              filteredThreads.map((thread) => {
                const alreadyLiked = likedIds.includes(thread.id)
                return (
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

                      <Link to={`/forum/${thread.id}`} className="thread-title-link">
                        <h2 className="thread-title">
                          <span>{thread.title}</span>
                          <ArrowRight size={16} className="thread-arrow" />
                        </h2>
                      </Link>

                      <p className="thread-excerpt">{thread.excerpt}</p>
                      <div className="thread-meta">
                        <span className="author-avatar" aria-hidden="true">
                          {thread.author.slice(0, 1).toUpperCase()}
                        </span>
                        <span>
                          {t.forum.byLabel} <strong>{thread.author}</strong> ({thread.role})
                        </span>
                        <span>•</span>
                        <span>
                          {t.forum.lastActivityLabel}: {formatIsoDate(thread.updatedAt, language)}
                        </span>
                      </div>
                    </div>

                    <div className="thread-stats">
                      <button
                        type="button"
                        className={`like-pill ${alreadyLiked ? 'is-liked' : ''}`}
                        disabled={alreadyLiked || likeMutation.isPending}
                        onClick={() => likeMutation.mutate(thread.id)}
                        title={isPl ? 'Oceń pozytywnie' : 'Upvote thread'}
                      >
                        <ThumbsUp size={14} />
                        <strong>{thread.likes}</strong>
                      </button>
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
                )
              })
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
                <p className="modal-desc">
                  {isPl
                    ? 'Temat zostanie zapisany bezpośrednio w bazie MariaDB i od razu pojawi się na forum.'
                    : 'Your topic will be saved directly to MariaDB and published immediately.'}
                </p>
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
                <span>{isPl ? 'Nick / Autor' : 'Nickname / Author'}</span>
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
                  rows={5}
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
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending
                    ? isPl
                      ? 'Publikowanie...'
                      : 'Publishing...'
                    : t.forum.modalSubmit}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
