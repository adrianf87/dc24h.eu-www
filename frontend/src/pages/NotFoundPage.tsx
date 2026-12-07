import { Link } from 'react-router-dom'
import { Compass, Home, MessageSquare } from 'lucide-react'
import { usePageMeta } from '../hooks/usePageMeta'
import { useLanguage } from '../i18n/LanguageContext'

export function NotFoundPage() {
  const { language, t } = useLanguage()
  const isPl = language === 'pl-PL'
  usePageMeta(isPl ? 'Nie znaleziono strony' : 'Page not found')

  return (
    <div className="page-stack">
      <section className="content-section">
        <div className="container not-found-wrap">
          <div className="not-found-code" aria-hidden="true">
            404
          </div>
          <span className="page-badge">
            <Compass size={14} />
            {isPl ? 'Zgubiony pakiet' : 'Lost packet'}
          </span>
          <h1 className="page-title">
            {isPl ? 'Ta strona nie istnieje' : 'This page does not exist'}
          </h1>
          <p className="page-subtitle" style={{ margin: '0 auto 28px' }}>
            {isPl
              ? 'Adres mógł się zmienić albo link jest niepoprawny. Wróć na stronę główną lub zajrzyj na forum.'
              : 'The address may have changed or the link is broken. Head back home or visit the community forum.'}
          </p>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
            <Link to="/" className="btn btn-primary btn-lg" viewTransition>
              <Home size={17} />
              <span>{t.nav.home}</span>
            </Link>
            <Link to="/forum" className="btn btn-secondary btn-lg" viewTransition>
              <MessageSquare size={17} />
              <span>{t.nav.forum}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
