import { useMemo, useState } from 'react'
import { CheckCircle2, ExternalLink, Monitor, ShieldCheck, Star } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

type PlatformFilter = 'all' | 'windows' | 'linux' | 'macos'

export function DownloadPage() {
  const { t } = useLanguage()
  const [platform, setPlatform] = useState<PlatformFilter>('all')

  const filteredClients = useMemo(() => {
    if (platform === 'all') return t.download.clients
    return t.download.clients.filter((client) => client.platforms.includes(platform))
  }, [platform, t.download.clients])

  const filters: Array<{ id: PlatformFilter; label: string }> = [
    { id: 'all', label: t.download.filterAll },
    { id: 'windows', label: t.download.filterWindows },
    { id: 'linux', label: t.download.filterLinux },
    { id: 'macos', label: t.download.filterMac },
  ]

  return (
    <div className="page-stack">
      <section className="page-hero">
        <div className="container">
          <span className="page-badge">{t.download.badge}</span>
          <h1 className="page-title">{t.download.title}</h1>
          <p className="page-subtitle">{t.download.subtitle}</p>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="filter-pills" role="tablist" aria-label="Operating system filter">
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={platform === item.id}
                className={`filter-pill ${platform === item.id ? 'is-active' : ''}`}
                onClick={() => setPlatform(item.id)}
              >
                <Monitor size={14} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="cards-grid cols-2 download-grid">
            {filteredClients.map((client) => (
              <article
                key={client.id}
                className={`surface-card client-card ${client.recommended ? 'is-featured' : ''}`}
              >
                <div className="client-card-top">
                  <div>
                    <div className="client-title-row">
                      <h2>{client.name}</h2>
                      {client.recommended && (
                        <span className="tag tag-accent">
                          <Star size={12} />
                          {t.download.recommendedBadge}
                        </span>
                      )}
                    </div>
                    <div className="platform-chips">
                      {client.platforms.map((os) => (
                        <span key={os} className="os-chip">
                          {os === 'macos' ? 'macOS' : os.charAt(0).toUpperCase() + os.slice(1)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="client-description">{client.description}</p>

                <dl className="client-specs">
                  <div>
                    <dt>{t.download.versionLabel}</dt>
                    <dd>{client.version}</dd>
                  </div>
                  <div>
                    <dt>{t.download.licenseLabel}</dt>
                    <dd>{client.license}</dd>
                  </div>
                  <div>
                    <dt>{t.download.protocolsLabel}</dt>
                    <dd className="protocol-list">
                      {client.protocols.map((proto) => (
                        <span key={proto} className="inline-badge">
                          <ShieldCheck size={12} />
                          {proto}
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>

                <div className="client-actions">
                  <a
                    href={client.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn ${client.recommended ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    <span>{t.download.officialSiteButton}</span>
                    <ExternalLink size={16} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="surface-card checklist-card">
            <div className="section-header compact">
              <h2 className="section-title">{t.download.configSectionTitle}</h2>
              <p className="section-subtitle">{t.download.configSectionDescription}</p>
            </div>
            <div className="checklist-grid">
              {t.download.setupNotes.map((note) => (
                <div key={note.title} className="checklist-item">
                  <CheckCircle2 size={20} className="checklist-icon" />
                  <div>
                    <h3>{note.title}</h3>
                    <p>{note.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
