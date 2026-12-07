import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Monitor,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { useToast } from '../components/ToastContext'
import { usePageMeta } from '../hooks/usePageMeta'
import { useLanguage } from '../i18n/LanguageContext'
import { fetchDownloadStats, trackClientDownload } from '../services/api'

type PlatformFilter = 'all' | 'windows' | 'linux' | 'macos'

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function DownloadPage() {
  const { language, t } = useLanguage()
  const { notify } = useToast()
  const queryClient = useQueryClient()
  const isPl = language === 'pl-PL'
  usePageMeta(t.nav.download, t.download.subtitle)

  const [platform, setPlatform] = useState<PlatformFilter>('all')
  const [nick, setNick] = useState('DC24H_User')
  const [userDesc, setUserDesc] = useState('DC24H.EU Member')
  const [protocol, setProtocol] = useState<'adcs' | 'nmdc'>('adcs')
  const [xmlCopied, setXmlCopied] = useState(false)

  const statsQuery = useQuery({
    queryKey: ['download-stats'],
    queryFn: fetchDownloadStats,
    staleTime: 20_000,
  })

  const trackMutation = useMutation({
    mutationFn: trackClientDownload,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['download-stats'] })
      void queryClient.invalidateQueries({ queryKey: ['platform-status'] })
    },
  })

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

  const hubServer =
    protocol === 'adcs' ? 'adcs://hub.dc24h.eu:2780' : 'dchub://hub.dc24h.eu:411'

  const favoritesXml = useMemo(() => {
    const safeNick = escapeXml(nick.trim() || 'DC24H_User')
    const safeDesc = escapeXml(userDesc.trim() || 'DC24H.EU Member')
    return `<?xml version="1.0" encoding="utf-8" standalone="yes"?>
<Favorites>
  <Hubs>
    <Hub
      Name="DC24H.EU Direct Connect (${protocol.toUpperCase()})"
      Connect="1"
      Description="24/7 European Direct Connect Hub"
      Nick="${safeNick}"
      Server="${hubServer}"
      UserDescription="${safeDesc}"
      Encoding="UTF-8"
    />
  </Hubs>
</Favorites>`
  }, [hubServer, nick, protocol, userDesc])

  async function handleCopyXml() {
    try {
      await navigator.clipboard.writeText(favoritesXml)
      setXmlCopied(true)
      notify(isPl ? 'Skopiowano konfigurację Favorites.xml' : 'Copied Favorites.xml snippet', 'success')
      window.setTimeout(() => setXmlCopied(false), 2000)
    } catch {
      notify('Copy failed', 'error')
    }
  }

  function handleDownloadXml() {
    const blob = new Blob([favoritesXml], { type: 'application/xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `DC24H-EU-${protocol}-Favorites.xml`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    notify(
      isPl ? 'Pobrano plik konfiguracyjny XML.' : 'Downloaded Favorites XML configuration.',
      'success'
    )
  }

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
            {filteredClients.map((client) => {
              const clicks = statsQuery.data?.[client.id] ?? 0
              return (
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

                  <div className="client-actions-row">
                    <a
                      href={client.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackMutation.mutate(client.id)}
                      className={`btn ${client.recommended ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      <span>{t.download.officialSiteButton}</span>
                      <ExternalLink size={16} />
                    </a>
                    <span className="download-count-badge">
                      <Download size={13} />
                      <span>
                        {clicks} {isPl ? 'pobrań' : 'clicks'}
                      </span>
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="surface-card generator-card">
            <div className="section-header compact">
              <span className="section-eyebrow">
                <Code2 size={14} />
                {isPl ? 'Generator Konfiguracji' : 'Interactive Hub Config Builder'}
              </span>
              <h2 className="section-title">
                {isPl ? 'Generator pliku Favorites.xml' : 'Favorites.xml Hub Config Generator'}
              </h2>
              <p className="section-subtitle">
                {isPl
                  ? 'Wpisz swój nick i wygeneruj gotowy wpis dla DC++, AirDC++ lub ApexDC++.'
                  : 'Enter your nickname to generate a ready-to-use hub entry for DC++, AirDC++, or ApexDC++.'}
              </p>
            </div>

            <div className="generator-grid">
              <div className="form-stack">
                <label className="field-label">
                  <span>{isPl ? 'Twój Nick DC' : 'Direct Connect Nickname'}</span>
                  <input
                    type="text"
                    value={nick}
                    onChange={(e) => setNick(e.target.value)}
                    maxLength={32}
                    className="text-input"
                  />
                </label>

                <label className="field-label">
                  <span>{isPl ? 'Opis użytkownika' : 'User Description'}</span>
                  <input
                    type="text"
                    value={userDesc}
                    onChange={(e) => setUserDesc(e.target.value)}
                    maxLength={64}
                    className="text-input"
                  />
                </label>

                <div className="field-label">
                  <span>{isPl ? 'Protokół połączenia' : 'Hub Protocol'}</span>
                  <div className="filter-pills">
                    <button
                      type="button"
                      className={`filter-pill ${protocol === 'adcs' ? 'is-active' : ''}`}
                      onClick={() => setProtocol('adcs')}
                    >
                      ADCS • TLS 1.3 (2780)
                    </button>
                    <button
                      type="button"
                      className={`filter-pill ${protocol === 'nmdc' ? 'is-active' : ''}`}
                      onClick={() => setProtocol('nmdc')}
                    >
                      NMDC Classic (411)
                    </button>
                  </div>
                </div>

                <div className="hero-actions" style={{ marginTop: 4 }}>
                  <button type="button" className="btn btn-primary" onClick={handleDownloadXml}>
                    <Download size={16} />
                    <span>{isPl ? 'Pobierz XML' : 'Download XML'}</span>
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={handleCopyXml}>
                    {xmlCopied ? <Check size={16} /> : <Copy size={16} />}
                    <span>{xmlCopied ? t.home.copied : t.home.copyAddress}</span>
                  </button>
                </div>
              </div>

              <pre className="code-preview">
                <code>{favoritesXml}</code>
              </pre>
            </div>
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
