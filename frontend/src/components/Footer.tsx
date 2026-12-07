import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'

export function Footer() {
  const { t } = useLanguage()
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand-col">
          <div className="footer-brand-title">
            <span className="brand-name">{t.meta.siteName}</span>
            <span className="footer-dot">•</span>
            <span className="footer-sub">{t.meta.tagline}</span>
          </div>
          <p className="footer-description">{t.footer.description}</p>
        </div>

        <div className="footer-col">
          <h3 className="footer-heading">{t.footer.navigationTitle}</h3>
          <ul className="footer-links">
            <li>
              <Link to="/">{t.nav.home}</Link>
            </li>
            <li>
              <Link to="/project">{t.nav.project}</Link>
            </li>
            <li>
              <Link to="/forum">{t.nav.forum}</Link>
            </li>
            <li>
              <Link to="/download">{t.nav.download}</Link>
            </li>
            <li>
              <Link to="/contact">{t.nav.contact}</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-heading">{t.footer.networkTitle}</h3>
          <ul className="footer-endpoints">
            <li>
              <span className="endpoint-badge">ADCS</span>
              <code>adcs://hub.dc24h.eu:2780</code>
            </li>
            <li>
              <span className="endpoint-badge is-muted">NMDC</span>
              <code>dchub://hub.dc24h.eu:411</code>
            </li>
            <li>
              <span className="endpoint-badge is-muted">API</span>
              <code>/api</code>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>
            © {year} {t.meta.siteName} {t.meta.tagline}. {t.footer.rights}
          </span>
          <span className="footer-stack">{t.footer.builtFor}</span>
        </div>
      </div>
    </footer>
  )
}
