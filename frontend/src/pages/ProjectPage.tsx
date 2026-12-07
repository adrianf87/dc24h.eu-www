import { Link } from 'react-router-dom'
import { Activity, ArrowRight, Cpu, Database, Layers, Network, Shield } from 'lucide-react'
import { useLiveTelemetry } from '../hooks/useLiveTelemetry'
import { useLanguage } from '../i18n/LanguageContext'

export function ProjectPage() {
  const { language, t } = useLanguage()
  const { telemetry } = useLiveTelemetry()
  const archIcons = [Network, Layers, Cpu]
  const isPl = language === 'pl-PL'

  return (
    <div className="page-stack">
      <section className="page-hero">
        <div className="container">
          <span className="page-badge">{t.project.badge}</span>
          <h1 className="page-title">{t.project.title}</h1>
          <p className="page-subtitle">{t.project.subtitle}</p>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="surface-card prose-card">
            <div className="project-overview-header">
              <h2>{t.project.overviewTitle}</h2>
              {telemetry && (
                <span className="inline-badge">
                  <Activity size={13} />
                  {isPl
                    ? `API ${telemetry.nodeVersion} • MariaDB ${telemetry.database.latencyMs} ms`
                    : `API ${telemetry.nodeVersion} • MariaDB ${telemetry.database.latencyMs} ms`}
                </span>
              )}
            </div>
            <div className="prose-paragraphs">
              {t.project.overviewParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="tech-pill-strip">
              <span className="tech-pill">React 19</span>
              <span className="tech-pill">TypeScript</span>
              <span className="tech-pill">Vite 8</span>
              <span className="tech-pill">TanStack Query</span>
              <span className="tech-pill">Express 5</span>
              <span className="tech-pill">MariaDB 10.11</span>
              <span className="tech-pill">Server-Sent Events</span>
              <span className="tech-pill">Apache2 TLS Proxy</span>
            </div>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="cta-banner" style={{ marginTop: 0 }}>
            <div>
              <span className="section-eyebrow" style={{ marginBottom: 6 }}>
                <Cpu size={14} />
                {isPl ? 'Wyróżnione Repozytorium Open Source' : 'Featured Open-Source Repository'}
              </span>
              <h3>dc24h.eu-high-starter — C++20 ADC / ADCS Hub Server</h3>
              <p>
                {isPl
                  ? 'Przeglądaj wszystkie pliki źródłowe C++20, migracje MariaDB v11, dokumentację PL/US oraz pobierz archiwum .tar.gz bezpośrednio z serwera.'
                  : 'Browse all C++20 source files, MariaDB v11 migrations, bilingual docs, and download the .tar.gz archive directly from our backend.'}
              </p>
            </div>
            <div className="cta-banner-actions">
              <Link to="/project/dc24h.eu-high-starter" className="btn btn-primary">
                <span>{isPl ? 'Otwórz projekt' : 'Explore Repository'}</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t.project.architectureTitle}</h2>
          </div>
          <div className="cards-grid cols-3">
            {t.project.architectureCards.map((card, index) => {
              const Icon = archIcons[index % archIcons.length]
              return (
                <article key={card.title} className="surface-card">
                  <div className="arch-card-top">
                    <div className="card-icon-wrap">
                      <Icon size={20} />
                    </div>
                    <span className="tag tag-muted">{card.label}</span>
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t.project.specsTitle}</h2>
          </div>
          <div className="surface-card table-card">
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>{t.project.specsHeaders.protocol}</th>
                    <th>{t.project.specsHeaders.address}</th>
                    <th>{t.project.specsHeaders.port}</th>
                    <th>{t.project.specsHeaders.encryption}</th>
                    <th>{t.project.specsHeaders.notes}</th>
                  </tr>
                </thead>
                <tbody>
                  {t.project.specsRows.map((row) => (
                    <tr key={row.address}>
                      <td className="cell-strong">{row.protocol}</td>
                      <td>
                        <code>{row.address}</code>
                      </td>
                      <td>
                        <code>{row.port}</code>
                      </td>
                      <td>
                        <span className="inline-badge">
                          <Shield size={13} />
                          {row.encryption}
                        </span>
                      </td>
                      <td>{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{t.project.roadmapTitle}</h2>
          </div>
          <div className="cards-grid cols-3">
            {t.project.roadmapItems.map((item, idx) => (
              <article key={item.phase} className="surface-card roadmap-card">
                <div className="roadmap-top">
                  <span className="tag tag-accent">{item.phase}</span>
                  <span
                    className={`status-chip ${
                      idx <= 1 ? 'is-done' : 'is-active'
                    }`}
                  >
                    {idx === 1
                      ? isPl
                        ? 'Wdrożony'
                        : 'Live'
                      : item.status}
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                {idx === 1 && telemetry && (
                  <div className="roadmap-live-meta">
                    <Database size={13} />
                    <span>{telemetry.database.version.split('-')[0]} • SSE Active</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
