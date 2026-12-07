import { Cpu, Layers, Network, Shield } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'

export function ProjectPage() {
  const { t } = useLanguage()
  const archIcons = [Network, Layers, Cpu]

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
            <h2>{t.project.overviewTitle}</h2>
            <div className="prose-paragraphs">
              {t.project.overviewParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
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
                      idx === 0 ? 'is-done' : idx === 1 ? 'is-active' : 'is-planned'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
