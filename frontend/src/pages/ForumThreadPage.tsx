import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Eye, MessageSquare, Pin, Send, ThumbsUp } from 'lucide-react'
import { useToast } from '../components/ToastContext'
import { usePageMeta } from '../hooks/usePageMeta'
import { useLanguage } from '../i18n/LanguageContext'
import { createForumReply, fetchForumThreadDetail, likeForumThread } from '../services/api'

function formatDate(iso: string, locale: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function ForumThreadPage() {
  const { id } = useParams<{ id: string }>()
  const threadId = Number.parseInt(id || '', 10)
  const { language, t } = useLanguage()
  const { notify } = useToast()
  const queryClient = useQueryClient()
  const isPl = language === 'pl-PL'

  const [author, setAuthor] = useState('')
  const [body, setBody] = useState('')
  const [liked, setLiked] = useState(false)
  const [replyError, setReplyError] = useState<string | null>(null)

  const detailQuery = useQuery({
    queryKey: ['forum-thread', threadId],
    queryFn: () => fetchForumThreadDetail(threadId),
    enabled: Number.isInteger(threadId) && threadId > 0,
    staleTime: 10_000,
  })

  usePageMeta(
    detailQuery.data?.thread.title || t.nav.forum,
    detailQuery.data?.thread.excerpt || t.forum.subtitle
  )

  const replyMutation = useMutation({
    mutationFn: (payload: { author?: string; body: string }) =>
      createForumReply(threadId, payload),
    onSuccess: () => {
      setBody('')
      setReplyError(null)
      void queryClient.invalidateQueries({ queryKey: ['forum-thread', threadId] })
      void queryClient.invalidateQueries({ queryKey: ['forum-threads'] })
      notify(isPl ? 'Odpowiedź została dodana.' : 'Reply posted successfully.', 'success')
    },
    onError: (err: Error) => {
      setReplyError(err.message)
    },
  })

  const likeMutation = useMutation({
    mutationFn: () => likeForumThread(threadId),
    onSuccess: () => {
      setLiked(true)
      void queryClient.invalidateQueries({ queryKey: ['forum-thread', threadId] })
      void queryClient.invalidateQueries({ queryKey: ['forum-threads'] })
    },
  })

  function handleReplySubmit(event: FormEvent) {
    event.preventDefault()
    if (body.trim().length < 3) {
      setReplyError(
        isPl ? 'Odpowiedź musi mieć co najmniej 3 znaki.' : 'Reply must be at least 3 characters.'
      )
      return
    }
    replyMutation.mutate({
      author: author.trim() || undefined,
      body: body.trim(),
    })
  }

  return (
    <div className="page-stack">
      <section className="page-hero">
        <div className="container">
          <Link to="/forum" className="back-link">
            <ArrowLeft size={16} />
            <span>{isPl ? 'Powrót do Forum' : 'Back to Forum'}</span>
          </Link>
        </div>
      </section>

      <section className="content-section" style={{ paddingTop: 18 }}>
        <div className="container thread-detail-stack">
          {detailQuery.isLoading ? (
            <div className="surface-card skeleton-card">
              <div className="skeleton-line short" />
              <div className="skeleton-line title" />
              <div className="skeleton-line body" />
              <div className="skeleton-line body" />
            </div>
          ) : detailQuery.isError || !detailQuery.data ? (
            <div className="surface-card empty-state">
              <h2>{isPl ? 'Nie znaleziono wątku' : 'Thread not found'}</h2>
              <p style={{ marginBottom: 18 }}>
                {isPl
                  ? 'Wybrany temat nie istnieje lub został usunięty.'
                  : 'The requested forum topic does not exist.'}
              </p>
              <Link to="/forum" className="btn btn-primary">
                {isPl ? 'Wróć do listy wątków' : 'Return to Forum'}
              </Link>
            </div>
          ) : (
            <>
              <article className="surface-card thread-hero-card">
                <div className="thread-badges">
                  {detailQuery.data.thread.pinned && (
                    <span className="tag tag-accent">
                      <Pin size={12} />
                      {t.forum.pinnedLabel}
                    </span>
                  )}
                  <span className="tag tag-muted">
                    {t.forum.categories[detailQuery.data.thread.category]}
                  </span>
                </div>

                <h1 className="thread-detail-title">{detailQuery.data.thread.title}</h1>

                <div className="thread-meta" style={{ marginBottom: 20 }}>
                  <span className="author-avatar" aria-hidden="true">
                    {detailQuery.data.thread.author.slice(0, 1).toUpperCase()}
                  </span>
                  <span>
                    <strong>{detailQuery.data.thread.author}</strong> ({detailQuery.data.thread.role})
                  </span>
                  <span>•</span>
                  <span>{formatDate(detailQuery.data.thread.createdAt, language)}</span>
                </div>

                <div className="thread-body-content">
                  {detailQuery.data.thread.body.split('\n').map((line, i) =>
                    line.trim() ? <p key={i}>{line}</p> : <br key={i} />
                  )}
                </div>

                <div className="thread-detail-footer">
                  <button
                    type="button"
                    className={`like-pill ${liked ? 'is-liked' : ''}`}
                    disabled={liked || likeMutation.isPending}
                    onClick={() => likeMutation.mutate()}
                  >
                    <ThumbsUp size={15} />
                    <span>
                      <strong>{detailQuery.data.thread.likes}</strong>{' '}
                      {isPl ? 'Polubień' : 'Likes'}
                    </span>
                  </button>

                  <div className="thread-footer-metrics">
                    <span className="thread-stat">
                      <MessageSquare size={15} />
                      <strong>{detailQuery.data.replies.length}</strong> {t.forum.repliesLabel}
                    </span>
                    <span className="thread-stat">
                      <Eye size={15} />
                      <strong>{detailQuery.data.thread.views}</strong> {t.forum.viewsLabel}
                    </span>
                  </div>
                </div>
              </article>

              <section className="replies-section">
                <h2 className="replies-heading">
                  {isPl ? 'Odpowiedzi' : 'Replies'} ({detailQuery.data.replies.length})
                </h2>

                {detailQuery.data.replies.length === 0 ? (
                  <div className="surface-card empty-state">
                    {isPl
                      ? 'Brak odpowiedzi — bądź pierwszą osobą, która odpowie w tym wątku.'
                      : 'No replies yet — be the first to contribute to this discussion.'}
                  </div>
                ) : (
                  <div className="replies-list">
                    {detailQuery.data.replies.map((reply) => (
                      <article key={reply.id} className="surface-card reply-card">
                        <div className="thread-meta" style={{ marginBottom: 10 }}>
                          <span className="author-avatar" aria-hidden="true">
                            {reply.author.slice(0, 1).toUpperCase()}
                          </span>
                          <strong>{reply.author}</strong>
                          <span>•</span>
                          <span>{formatDate(reply.createdAt, language)}</span>
                        </div>
                        <p className="reply-body">{reply.body}</p>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section className="surface-card reply-composer">
                <h3>{isPl ? 'Dodaj odpowiedź' : 'Post a Reply'}</h3>
                {replyError && (
                  <div className="alert-banner is-error" role="alert">
                    <span>{replyError}</span>
                  </div>
                )}
                <form onSubmit={handleReplySubmit} className="form-stack">
                  <label className="field-label">
                    <span>{isPl ? 'Twój nick (opcjonalnie)' : 'Your Nickname (optional)'}</span>
                    <input
                      type="text"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      placeholder="DC_User"
                      maxLength={40}
                      className="text-input"
                    />
                  </label>
                  <label className="field-label">
                    <span>{isPl ? 'Treść odpowiedzi' : 'Reply Message'}</span>
                    <textarea
                      rows={4}
                      required
                      minLength={3}
                      maxLength={3000}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                      placeholder={
                        isPl ? 'Napisz swoją odpowiedź...' : 'Write your reply here...'
                      }
                      className="text-input textarea-input"
                    />
                  </label>
                  <div>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={replyMutation.isPending}
                    >
                      <Send size={15} />
                      <span>
                        {replyMutation.isPending
                          ? isPl
                            ? 'Wysyłanie...'
                            : 'Posting...'
                          : isPl
                            ? 'Wyślij odpowiedź'
                            : 'Post Reply'}
                      </span>
                    </button>
                  </div>
                </form>
              </section>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
