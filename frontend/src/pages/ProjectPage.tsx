import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Cpu,
  Database,
  ExternalLink,
  Layers,
  Network,
  Shield,
} from 'lucide-react'
import { PROJECT_CATALOG } from '../data/projects'
import { useLiveTelemetry } from '../hooks/useLiveTelemetry'
import { usePageMeta } from '../hooks/usePageMeta'
import { useLanguage } from '../i18n/LanguageContext'
import { prefetchRoute } from '../lib/routePrefetch'
import { fetchProjectsList } from '../services/api'

export function ProjectPage() {
  const { language, t } = useLanguage()
  const { telemetry } = useLiveTelemetry()
  const archIcons = [Network, Layers, Cpu]
  const isPl = language === 'pl-PL'

  usePageMeta(t.nav.project, t.project.subtitle)

  const projectsQuery = useQuery({
    queryKey: ['projects-list'],
    queryFn: fetchProjectsList,
    staleTime: 60_000,
  })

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
                  API {telemetry.nodeVersion} • MariaDB {telemetry.database.latencyMs} ms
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
              <span className="tech-pill">TypeScript 6</span>
              <span className="tech-pill">Vite 8</span>
              <span className="tech-pill">TanStack Query</span>
              <span className="tech-pill">Express 5</span>
              <span className="tech-pill">MariaDB 10.11</span>
              <span className="tech-pill">Server-Sent Events</span>
              <span className="tech-pill">C++20 ADC/ADCS</span>
              <span className="tech-pill">Apache2 TLS Proxy</span>
            </div>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {isPl ? 'Repozytoria Open Source DC24H.EU' : 'DC24H.EU Open-Source Repositories'}
            </h2>
            <p className="section-subtitle">
              {isPl
                ? 'Oba projekty są zsynchronizowane na serwerze i udostępniają przeglądarkę plików, renderowane README oraz archiwa .tar.gz.'
                : 'Both repositories are mirrored on our server with live file explorers, rendered Markdown docs, and .tar.gz archives.'}
            </p>
          </div>

          <div className="cards-grid cols-2">
            {PROJECT_CATALOG.map((entry) => {
              const Icon = entry.icon
              const live = projectsQuery.data?.find((item) => item.slug === entry.slug)
              return (
                <article key={entry.slug} className="surface-card repo-showcase-card">
                  <div className="arch-card-top">
                    <div className="card-icon-wrap">
                      <Icon size={20} />
                    </div>
                    <div className="repo-badge-row">
                      <span className="tag tag-accent">{live?.version || entry.badge}</span>
                      {live && (
                        <span className="tag tag-muted">
                          {live.stats.files} {isPl ? 'plików' : 'files'}
                        </span>
                      )}
                    </div>
                  </div>
                  <h3>{entry.title}</h3>
                  <p style={{ marginBottom: 18 }}>
                    {isPl
                      ? live?.descriptionPl || entry.taglinePl
                      : live?.descriptionEn || entry.taglineEn}
                  </p>
                  <div className="repo-showcase-actions">
                    <Link
                      to={`/project/${entry.slug}`}
                      viewTransition
                      onMouseEnter={() => prefetchRoute(`/project/${entry.slug}`)}
                      className="btn btn-primary"
                    >
                      <span>{isPl ? 'Otwórz repozytorium' : 'Open Repository'}</span>
                      <ArrowRight size={15} />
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
                  <span className={`status-chip ${idx <= 1 ? 'is-done' : 'is-active'}`}>
                    {idx === 1 ? (isPl ? 'Wdrożony' : 'Live') : item.status}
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
