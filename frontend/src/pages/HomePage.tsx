import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Globe,
  Laptop,
  Lock,
  MessageSquare,
  Radio,
  Server,
  ShieldCheck,
} from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

const HUB_ENDPOINTS = [
  {
    id: 'adcs',
    address: 'adcs://hub.dc24h.eu:2780',
    recommended: true,
  },
  {
    id: 'nmdc',
    address: 'dchub://hub.dc24h.eu:411',
    recommended: false,
  },
]

export function HomePage() {
  const { t } = useLanguage()
  const [copiedId, setCopiedId] = useState<string | null>(null)

  async function handleCopy(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedId(id)
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current))
      }, 2000)
    } catch {
      // Clipboard API fallback not needed when blocked
    }
  }

  const featureIcons = [ShieldCheck, Server, Laptop, MessageSquare]

  return (
    <div className="page-stack">
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="status-pill">
              <span className="status-pulse" aria-hidden="true" />
              <span>{t.home.statusBadge}</span>
            </div>
            <h1 className="hero-title">{t.home.heroTitle}</h1>
            <p className="hero-subtitle">{t.home.heroSubtitle}</p>
            <p className="hero-description">{t.home.heroDescription}</p>

            <div className="hero-actions">
              <Link to="/project" className="btn btn-primary">
                <span>{t.home.primaryCta}</span>
                <ArrowRight size={17} />
              </Link>
              <Link to="/download" className="btn btn-secondary">
                <Download size={17} />
                <span>{t.home.secondaryCta}</span>
              </Link>
            </div>
          </div>

          <aside className="hub-connect-card" aria-label={t.home.hubCardTitle}>
            <div className="hub-card-header">
              <div className="hub-card-icon">
                <Radio size={20} />
              </div>
              <div>
                <h2 className="hub-card-title">{t.home.hubCardTitle}</h2>
                <p className="hub-card-subtitle">{t.home.hubCardSubtitle}</p>
              </div>
            </div>

            <div className="endpoint-list">
              {HUB_ENDPOINTS.map((endpoint) => (
                <div
                  key={endpoint.id}
                  className={`endpoint-card ${endpoint.recommended ? 'is-primary' : ''}`}
                >
                  <div className="endpoint-top">
                    <span className={`tag ${endpoint.recommended ? 'tag-accent' : 'tag-muted'}`}>
                      {endpoint.recommended ? t.home.recommendedTag : t.home.legacyTag}
                    </span>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => handleCopy(endpoint.id, endpoint.address)}
                    >
                      {copiedId === endpoint.id ? (
                        <>
                          <Check size={14} />
                          <span>{t.home.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} />
                          <span>{t.home.copyAddress}</span>
                        </>
                      )}
                    </button>
                  </div>
                  <code className="endpoint-code">{endpoint.address}</code>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="stats-strip">
        <div className="container stats-grid">
          <div className="stat-item">
            <span className="stat-icon">
              <Radio size={18} />
            </span>
            <div>
              <div className="stat-value">{t.home.stats.uptimeValue}</div>
              <div className="stat-label">{t.home.stats.uptimeLabel}</div>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon">
              <Server size={18} />
            </span>
            <div>
              <div className="stat-value">{t.home.stats.protocolsValue}</div>
              <div className="stat-label">{t.home.stats.protocolsLabel}</div>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon">
              <Lock size={18} />
            </span>
            <div>
              <div className="stat-value">{t.home.stats.securityValue}</div>
              <div className="stat-label">{t.home.stats.securityLabel}</div>
            </div>
          </div>
          <div className="stat-item">
            <span className="stat-icon">
              <Globe size={18} />
            </span>
            <div>
              <div className="stat-value">{t.home.stats.availabilityValue}</div>
              <div className="stat-label">{t.home.stats.availabilityLabel}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t.home.featuresTitle}</h2>
            <p className="section-subtitle">{t.home.featuresSubtitle}</p>
          </div>
          <div className="cards-grid cols-2">
            {t.home.features.map((feature, index) => {
              const Icon = featureIcons[index % featureIcons.length]
              return (
                <article key={feature.title} className="surface-card feature-card">
                  <div className="card-icon-wrap">
                    <Icon size={22} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t.home.quickStartTitle}</h2>
            <p className="section-subtitle">{t.home.quickStartSubtitle}</p>
          </div>
          <div className="cards-grid cols-3">
            {t.home.steps.map((step) => (
              <article key={step.stepNumber} className="surface-card step-card">
                <span className="step-number">{step.stepNumber}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
