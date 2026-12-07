import { useState } from 'react'
import type { FormEvent } from 'react'
import { Copy, Globe, Mail, Radio, Send } from 'lucide-react'
import { useToast } from '../components/ToastContext'
import { usePageMeta } from '../hooks/usePageMeta'
import { useLanguage } from '../i18n/LanguageContext'
import { submitContactMessage } from '../services/api'

type FormStatus =
  | { type: 'idle' }
  | { type: 'error'; text: string }
  | { type: 'success'; text: string }
  | { type: 'offline'; text: string }

export function ContactPage() {
  const { language, t } = useLanguage()
  const { notify } = useToast()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState<'general' | 'hubAccess' | 'technical' | 'partnership'>(
    'general'
  )
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<FormStatus>({ type: 'idle' })

  const infoIcons = [Mail, Radio, Globe]
  const isPl = language === 'pl-PL'
  usePageMeta(t.nav.contact, t.contact.subtitle)

  async function handleCopyChannel(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      notify(isPl ? `Skopiowano: ${value}` : `Copied: ${value}`, 'success')
    } catch {
      notify(value, 'info')
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedMessage = message.trim()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!trimmedName || !emailRegex.test(trimmedEmail) || trimmedMessage.length < 10) {
      setStatus({ type: 'error', text: t.contact.validationError })
      return
    }

    setSubmitting(true)
    setStatus({ type: 'idle' })

    const result = await submitContactMessage({
      name: trimmedName,
      email: trimmedEmail,
      topic,
      message: trimmedMessage,
      language,
    })

    setSubmitting(false)

    if (result.ok) {
      setStatus({ type: 'success', text: t.contact.successMessage })
      notify(t.contact.successMessage, 'success')
      setName('')
      setEmail('')
      setMessage('')
    } else if (result.offline) {
      setStatus({ type: 'offline', text: t.contact.offlineFallbackMessage })
    } else {
      setStatus({ type: 'error', text: result.error || t.contact.validationError })
    }
  }

  return (
    <div className="page-stack">
      <section className="page-hero">
        <div className="container">
          <span className="page-badge">{t.contact.badge}</span>
          <h1 className="page-title">{t.contact.title}</h1>
          <p className="page-subtitle">{t.contact.subtitle}</p>
        </div>
      </section>

      <section className="content-section">
        <div className="container contact-grid">
          <div className="surface-card contact-form-card">
            <h2>{t.contact.formTitle}</h2>
            <p className="card-lead">{t.contact.formSubtitle}</p>

            {status.type !== 'idle' && (
              <div
                className={`alert-banner ${
                  status.type === 'error'
                    ? 'is-error'
                    : status.type === 'offline'
                      ? 'is-info'
                      : 'is-success'
                }`}
                role="status"
              >
                <span>{status.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-stack" noValidate>
              <div className="form-row-2">
                <label className="field-label">
                  <span>{t.contact.nameLabel}</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contact.namePlaceholder}
                    className="text-input"
                    required
                  />
                </label>

                <label className="field-label">
                  <span>{t.contact.emailLabel}</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.contact.emailPlaceholder}
                    className="text-input"
                    required
                  />
                </label>
              </div>

              <label className="field-label">
                <span>{t.contact.topicLabel}</span>
                <select
                  value={topic}
                  onChange={(e) =>
                    setTopic(
                      e.target.value as 'general' | 'hubAccess' | 'technical' | 'partnership'
                    )
                  }
                  className="text-input"
                >
                  <option value="general">{t.contact.topics.general}</option>
                  <option value="hubAccess">{t.contact.topics.hubAccess}</option>
                  <option value="technical">{t.contact.topics.technical}</option>
                  <option value="partnership">{t.contact.topics.partnership}</option>
                </select>
              </label>

              <label className="field-label">
                <span>{t.contact.messageLabel}</span>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.messagePlaceholder}
                  className="text-input textarea-input"
                  required
                />
              </label>

              <div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Send size={16} />
                  <span>{submitting ? t.contact.submittingButton : t.contact.submitButton}</span>
                </button>
              </div>
            </form>
          </div>

          <aside className="contact-info-column">
            <h2 className="contact-info-title">{t.contact.infoTitle}</h2>
            <div className="contact-info-list">
              {t.contact.infoCards.map((card, index) => {
                const Icon = infoIcons[index % infoIcons.length]
                const isCopyable = index === 0 || index === 1
                return (
                  <article key={card.label} className="surface-card info-channel-card">
                    <div className="card-icon-wrap">
                      <Icon size={20} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="info-channel-top">
                        <span className="info-channel-label">{card.label}</span>
                        {isCopyable && (
                          <button
                            type="button"
                            className="copy-btn"
                            onClick={() => void handleCopyChannel(card.value)}
                          >
                            <Copy size={12} />
                            <span>{t.home.copyAddress}</span>
                          </button>
                        )}
                      </div>
                      <div className="info-channel-value">{card.value}</div>
                      <p className="info-channel-desc">{card.description}</p>
                    </div>
                  </article>
                )
              })}
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
