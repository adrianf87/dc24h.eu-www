import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Database,
  Download,
  ExternalLink,
  FolderOpen,
  Globe,
  Laptop,
  Lock,
  MessageSquare,
  Radio,
  Server,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { NetworkCanvas } from '../components/NetworkCanvas'
import { useToast } from '../components/ToastContext'
import { PROJECT_CATALOG } from '../data/projects'
import { useLiveTelemetry } from '../hooks/useLiveTelemetry'
import { usePageMeta } from '../hooks/usePageMeta'
import { useLanguage } from '../i18n/LanguageContext'
import { prefetchRoute } from '../lib/routePrefetch'
import { fetchProjectsList } from '../services/api'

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

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  if (days > 0) return `${days}d ${hours}h ${minutes}m`
  if (hours > 0) return `${hours}h ${minutes}m ${secs}s`
  return `${minutes}m ${secs}s`
}

function handleSpotlightMove(event: MouseEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

function LatencySparkline({ values }: { values: number[] }) {
  const points = values.length > 1 ? values : [values[0] ?? 1.2, values[0] ?? 1.2]
  const max = Math.max(...points, 4)
  const min = Math.min(...points, 0)
  const range = Math.max(max - min, 0.5)
  const width = 220
  const height = 44

  const coords = points.map((val, idx) => {
    const x = (idx / Math.max(points.length - 1, 1)) * width
    const y = height - 6 - ((val - min) / range) * (height - 12)
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })

  const areaPath = `M 0,${height} L ${coords.join(' L ')} L ${width},${height} Z`

  return (
    <svg
      className="sparkline-svg"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sparklineFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.32" />
          <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#sparklineFill)" />
      <polyline
        fill="none"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(' ')}
      />
    </svg>
  )
}

export function HomePage() {
  const { language, t } = useLanguage()
  const { notify } = useToast()
  const { telemetry, sseConnected, latencyHistory } = useLiveTelemetry()
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const isPl = language === 'pl-PL'

  usePageMeta(undefined, t.home.heroDescription)

  const projectsQuery = useQuery({
    queryKey: ['projects-list'],
    queryFn: fetchProjectsList,
    staleTime: 60_000,
  })

  async function handleCopy(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedId(id)
      notify(isPl ? `Skopiowano adres: ${value}` : `Copied hub address: ${value}`, 'success')
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current))
      }, 2000)
    } catch {
      notify(value, 'info')
    }
  }

  const featureIcons = [ShieldCheck, Server, Laptop, MessageSquare]

  return (
    <div className="page-stack">
      <section className="hero-section hero-modern">
        <NetworkCanvas />
        <div className="hero-backdrop-glow" aria-hidden="true" />

        <div className="container hero-grid hero-foreground">
          <div className="hero-content">
            <div className="status-pill">
              <span className="status-pulse" aria-hidden="true" />
              <span>{t.home.statusBadge}</span>
            </div>
            <h1 className="hero-title">{t.home.heroTitle}</h1>
            <p className="hero-subtitle">{t.home.heroSubtitle}</p>
            <p className="hero-description">{t.home.heroDescription}</p>

            <div className="hero-actions">
              <Link
                to="/download"
                viewTransition
                onMouseEnter={() => prefetchRoute('/download')}
                className="btn btn-primary btn-lg"
              >
                <Download size={18} />
                <span>{t.home.secondaryCta}</span>
              </Link>
              <Link
                to="/project"
                viewTransition
                onMouseEnter={() => prefetchRoute('/project')}
                className="btn btn-secondary btn-lg"
              >
                <span>{t.home.primaryCta}</span>
                <ArrowRight size={17} />
              </Link>
              <Link
                to="/forum"
                viewTransition
                onMouseEnter={() => prefetchRoute('/forum')}
                className="btn btn-ghost btn-lg"
              >
                <MessageSquare size={17} />
                <span>{t.nav.forum}</span>
              </Link>
            </div>

            <div className="hero-trust-row">
              <span className="trust-chip">
                <Lock size={14} /> TLS 1.3 ADCS
              </span>
              <span className="trust-chip">
                <Globe size={14} /> IPv4 &amp; Native IPv6
              </span>
              <span className="trust-chip">
                <Zap size={14} /> React 19 + Express 5 + MariaDB
              </span>
            </div>
          </div>

          <aside className="hub-connect-card glass-elevated" aria-label={t.home.hubCardTitle}>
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
                    <div className="endpoint-actions">
                      <a
                        href={endpoint.address}
                        className="copy-btn"
                        title={isPl ? 'Otwórz w kliencie DC' : 'Open in DC client'}
                      >
                        <span>{isPl ? 'Połącz' : 'Launch'}</span>
                        <ArrowUpRight size={13} />
                      </a>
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
                  </div>
                  <code className="endpoint-code">{endpoint.address}</code>
                </div>
              ))}
            </div>

            <div className="telemetry-mini-panel">
              <div className="telemetry-mini-header">
                <span className="telemetry-mini-title">
                  <Activity size={14} />
                  {isPl ? 'Telemetria API na żywo' : 'Live Platform Telemetry'}
                </span>
                <span className={`sse-badge ${sseConnected ? 'is-live' : ''}`}>
                  <span className="live-dot is-online" aria-hidden="true" />
                  {sseConnected ? 'SSE LIVE' : 'ONLINE'}
                </span>
              </div>

              <div className="telemetry-mini-grid">
                <div className="telemetry-metric">
                  <span className="telemetry-label">MariaDB</span>
                  <strong className="telemetry-val">
                    {telemetry ? `${telemetry.database.latencyMs} ms` : '—'}
                  </strong>
                </div>
                <div className="telemetry-metric">
                  <span className="telemetry-label">{isPl ? 'Uptime API' : 'API Uptime'}</span>
                  <strong className="telemetry-val">
                    {telemetry ? formatUptime(telemetry.uptimeSeconds) : '—'}
                  </strong>
                </div>
                <div className="telemetry-metric">
                  <span className="telemetry-label">{isPl ? 'Wątki' : 'Threads'}</span>
                  <strong className="telemetry-val">
                    {telemetry ? telemetry.metrics.threads : '—'}
                  </strong>
                </div>
              </div>

              <div className="sparkline-wrap">
                <LatencySparkline values={latencyHistory} />
              </div>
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
              <Database size={18} />
            </span>
            <div>
              <div className="stat-value">
                {telemetry ? `${telemetry.database.latencyMs} ms` : t.home.stats.availabilityValue}
              </div>
              <div className="stat-label">
                {telemetry
                  ? isPl
                    ? 'Opóźnienie MariaDB (Live)'
                    : 'MariaDB Latency (Live)'
                  : t.home.stats.availabilityLabel}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">
              <Code2 size={14} />
              {isPl ? 'Otwarty ekosystem DC24H.EU' : 'Open-Source DC24H.EU Ecosystem'}
            </span>
            <h2 className="section-title">
              {isPl ? 'Nasze repozytoria Open Source' : 'Explore Our Open-Source Repositories'}
            </h2>
            <p className="section-subtitle">
              {isPl
                ? 'Przeglądaj kod źródłowy serwera huba C++20 oraz tej strony WWW na żywo z podglądem README i pobieraniem archiwum .tar.gz.'
                : 'Inspect live source trees, rendered Markdown docs, commit history, and .tar.gz archives directly from our backend mirror.'}
            </p>
          </div>

          <div className="cards-grid cols-2">
            {PROJECT_CATALOG.map((entry) => {
              const Icon = entry.icon
              const live = projectsQuery.data?.find((item) => item.slug === entry.slug)
              return (
                <article
                  key={entry.slug}
                  className="surface-card spotlight-card repo-showcase-card"
                  onMouseMove={handleSpotlightMove}
                >
                  <div className="arch-card-top">
                    <div className="card-icon-wrap">
                      <Icon size={21} />
                    </div>
                    <div className="repo-badge-row">
                      <span className="tag tag-accent">{entry.badge}</span>
                      {live && (
                        <span className="tag tag-muted">
                          {live.stats.files} {isPl ? 'plików' : 'files'}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3>{entry.title}</h3>
                  <p style={{ marginBottom: 16 }}>
                    {isPl
                      ? live?.descriptionPl || entry.taglinePl
                      : live?.descriptionEn || entry.taglineEn}
                  </p>

                  {live && live.languages.length > 0 && (
                    <div className="lang-legend" style={{ marginBottom: 18, gap: 12 }}>
                      {live.languages.slice(0, 4).map((lang) => (
                        <span key={lang.name} className="lang-legend-item">
                          <span className="lang-dot" style={{ backgroundColor: lang.color }} />
                          <strong>{lang.name}</strong>
                          <span>{lang.percent}%</span>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="repo-showcase-actions">
                    <Link
                      to={`/project/${entry.slug}`}
                      viewTransition
                      onMouseEnter={() => prefetchRoute(`/project/${entry.slug}`)}
                      className="btn btn-primary"
                    >
                      <FolderOpen size={15} />
                      <span>{isPl ? 'Przeglądaj kod i README' : 'Browse Code & README'}</span>
                    </Link>
                    <a
                      href={entry.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-secondary"
                    >
                      <span>GitHub</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">
              <Sparkles size={14} />
              {isPl ? 'Nowoczesna Platforma P2P' : 'Modern P2P Infrastructure'}
            </span>
            <h2 className="section-title">{t.home.featuresTitle}</h2>
            <p className="section-subtitle">{t.home.featuresSubtitle}</p>
          </div>
          <div className="bento-grid">
            {t.home.features.map((feature, index) => {
              const Icon = featureIcons[index % featureIcons.length]
              const isWide = index === 0 || index === 3
              return (
                <article
                  key={feature.title}
                  className={`surface-card spotlight-card bento-card ${isWide ? 'bento-wide' : ''}`}
                  onMouseMove={handleSpotlightMove}
                >
                  <div className="bento-top">
                    <div className="card-icon-wrap">
                      <Icon size={22} />
                    </div>
                    <span className="bento-index">0{index + 1}</span>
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

          <div className="cta-banner">
            <div>
              <h3>
                {isPl
                  ? 'Gotowy do szybkiej konfiguracji klienta?'
                  : 'Ready to generate your client hub config?'}
              </h3>
              <p>
                {isPl
                  ? 'Skorzystaj z generatora Favorites.xml w sekcji Download lub zadaj pytanie na żywym Forum.'
                  : 'Use the interactive Favorites.xml generator on the Download page or join live discussions in our Forum.'}
              </p>
            </div>
            <div className="cta-banner-actions">
              <Link to="/download" viewTransition className="btn btn-primary">
                <Download size={16} />
                <span>{t.nav.download}</span>
              </Link>
              <Link to="/forum" viewTransition className="btn btn-secondary">
                <MessageSquare size={16} />
                <span>{t.nav.forum}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
