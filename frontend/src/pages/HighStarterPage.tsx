import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Code2,
  Copy,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
  GitBranch,
  GitCommitHorizontal,
  HardDrive,
  ShieldCheck,
  Terminal,
} from 'lucide-react'
import { useToast } from '../components/ToastContext'
import { useLanguage } from '../i18n/LanguageContext'
import {
  fetchProjectDetail,
  fetchProjectFile,
  fetchProjectTree,
  getProjectArchiveUrl,
} from '../services/api'

const PROJECT_SLUG = 'dc24h.eu-high-starter'
const CLONE_CMD = 'git clone https://github.com/adrianf87/dc24h.eu-high-starter.git'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDate(iso: string, locale: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function HighStarterPage() {
  const { language } = useLanguage()
  const { notify } = useToast()
  const queryClient = useQueryClient()
  const isPl = language === 'pl-PL'

  const [currentDir, setCurrentDir] = useState('')
  const [selectedFile, setSelectedFile] = useState('README.md')
  const [cloneCopied, setCloneCopied] = useState(false)
  const [fileCopied, setFileCopied] = useState(false)

  const detailQuery = useQuery({
    queryKey: ['project-detail', PROJECT_SLUG],
    queryFn: () => fetchProjectDetail(PROJECT_SLUG),
    staleTime: 30_000,
  })

  const treeQuery = useQuery({
    queryKey: ['project-tree', PROJECT_SLUG, currentDir],
    queryFn: () => fetchProjectTree(PROJECT_SLUG, currentDir),
    staleTime: 60_000,
  })

  const fileQuery = useQuery({
    queryKey: ['project-file', PROJECT_SLUG, selectedFile],
    queryFn: () => fetchProjectFile(PROJECT_SLUG, selectedFile),
    enabled: Boolean(selectedFile),
    staleTime: 60_000,
  })

  const project = detailQuery.data

  const breadcrumbs = currentDir ? currentDir.split('/').filter(Boolean) : []

  const quickShortcuts: Array<{ label: string; type: 'file' | 'dir'; target: string }> = [
    { label: 'README.md', type: 'file', target: 'README.md' },
    { label: 'CMakeLists.txt', type: 'file', target: 'CMakeLists.txt' },
    { label: 'src/', type: 'dir', target: 'src' },
    { label: 'database/migrations/', type: 'dir', target: 'database/migrations' },
    { label: 'config/', type: 'dir', target: 'config' },
    { label: 'webadmin/', type: 'dir', target: 'webadmin' },
    { label: isPl ? 'doc/pl/' : 'doc/us/', type: 'dir', target: isPl ? 'doc/pl' : 'doc/us' },
  ]

  const modules = isPl
    ? [
        {
          icon: Cpu,
          tag: 'src/ • include/',
          title: 'Rdzeń Huba ADC & ADCS w C++20',
          description:
            'Natywny serwer Direct Connect dla Linux (Debian i Ubuntu) z szyfrowaniem TLS 1.2/1.3 (ADCS), routingiem komend ADC (SUP/INF/SCH/RES/CTM/RCM), ochroną anty-flood oraz profilami ASan/UBSan/TSan.',
        },
        {
          icon: Database,
          tag: 'database/migrations/',
          title: 'Schemat MariaDB v11 i Migracje SQL',
          description:
            'Uporządkowane migracje od 0001 do 0011 obejmujące konta użytkowników, poświadczenia ADC, role, system banów, logi audytu zdarzeń, konfiguracji oraz operacji serwisowych.',
        },
        {
          icon: ShieldCheck,
          tag: 'webadmin/ • config/',
          title: 'Utwardzony WebAdmin (TypeScript) i Systemd',
          description:
            'Lokalny panel administracyjny z uwierzytelnianiem dwuskładnikowym (hasło + TOTP / Passkeys WebAuthn), kontrolerem systemd, ochroną CSRF oraz szablonami Apache2 HTTPS.',
        },
        {
          icon: BookOpen,
          tag: 'doc/pl/ • doc/us/ • .github/',
          title: 'Dokumentacja PL/US i Bramki CI/CD',
          description:
            'Kompletna dokumentacja architektoniczna i operacyjna po polsku i angielsku oraz pełne testy CI na Ubuntu 22.04/24.04/26.04 (CodeQL, fuzzing, recovery i testy regresyjne).',
        },
      ]
    : [
        {
          icon: Cpu,
          tag: 'src/ • include/',
          title: 'C++20 ADC & ADCS Hub Core',
          description:
            'Native Linux (Debian & Ubuntu) Direct Connect hub server implementing ADC and TLS 1.2/1.3 ADCS protocols, frame routing (SUP/INF/SCH/RES/CTM/RCM), anti-flood protection, and sanitizer builds.',
        },
        {
          icon: Database,
          tag: 'database/migrations/',
          title: 'MariaDB v11 Schema & SQL Migrations',
          description:
            'Versioned SQL migrations (0001–0011) managing accounts, ADC credentials, identities, roles, bans, durable audit events, configuration history, and hub service audits.',
        },
        {
          icon: ShieldCheck,
          tag: 'webadmin/ • config/',
          title: 'Hardened TypeScript WebAdmin & Systemd',
          description:
            'Local-only administration panel with password + TOTP/WebAuthn passkey authentication, dedicated systemd service controller, CSRF protection, and hardened Apache2 TLS templates.',
        },
        {
          icon: BookOpen,
          tag: 'doc/us/ • doc/pl/ • .github/',
          title: 'Bilingual Documentation & CI Gates',
          description:
            'Extensive technical architecture guides and operator runbooks in English and Polish backed by Ubuntu 22.04/24.04/26.04 CI matrices, CodeQL, fuzzers, and recovery verification.',
        },
      ]

  async function handleCopyClone() {
    try {
      await navigator.clipboard.writeText(CLONE_CMD)
      setCloneCopied(true)
      notify(isPl ? 'Skopiowano komendę git clone' : 'Copied git clone command', 'success')
      window.setTimeout(() => setCloneCopied(false), 2000)
    } catch {
      notify(CLONE_CMD, 'info')
    }
  }

  async function handleCopyFile() {
    if (!fileQuery.data?.content) return
    try {
      await navigator.clipboard.writeText(fileQuery.data.content)
      setFileCopied(true)
      notify(
        isPl
          ? `Skopiowano zawartość ${fileQuery.data.name}`
          : `Copied ${fileQuery.data.name} to clipboard`,
        'success'
      )
      window.setTimeout(() => setFileCopied(false), 2000)
    } catch {
      notify('Copy failed', 'error')
    }
  }

  function handleShortcut(item: { type: 'file' | 'dir'; target: string }) {
    if (item.type === 'dir') {
      setCurrentDir(item.target)
    } else {
      const parts = item.target.split('/')
      setCurrentDir(parts.length > 1 ? parts.slice(0, -1).join('/') : '')
      setSelectedFile(item.target)
    }
  }

  function handleArchiveDownloadClick() {
    notify(
      isPl
        ? 'Rozpoczęto pobieranie archiwum dc24h.eu-high-starter-main.tar.gz'
        : 'Downloading dc24h.eu-high-starter-main.tar.gz archive...',
      'info'
    )
    window.setTimeout(() => {
      void queryClient.invalidateQueries({ queryKey: ['project-detail', PROJECT_SLUG] })
    }, 1500)
  }

  const fileLines = fileQuery.data?.content ? fileQuery.data.content.split('\n') : []

  return (
    <div className="page-stack">
      <section className="page-hero">
        <div className="container">
          <Link to="/project" className="back-link" style={{ marginBottom: 16 }}>
            <ArrowLeft size={16} />
            <span>{isPl ? 'Powrót do przeglądów Projektu' : 'Back to Project Overview'}</span>
          </Link>

          <div className="repo-hero-grid">
            <div>
              <div className="repo-badge-row">
                <span className="page-badge" style={{ marginBottom: 0 }}>
                  <Cpu size={14} />
                  {project?.version || 'beta-0.9.20'} • {project?.license || 'GNU GPLv3'}
                </span>
                <span className="inline-badge">
                  <GitBranch size={13} />
                  {project?.branch || 'main'}
                </span>
              </div>

              <h1 className="page-title" style={{ marginTop: 16 }}>
                dc24h.eu-high-starter
              </h1>
              <p className="hero-subtitle" style={{ marginBottom: 12 }}>
                {isPl
                  ? project?.taglinePl ||
                    'Serwer Huba Direct Connect w C++20 dla Linux (ADC / ADCS TLS)'
                  : project?.taglineEn ||
                    'C++20 Direct Connect Hub Server for Linux (ADC / ADCS TLS)'}
              </p>
              <p className="page-subtitle">
                {isPl
                  ? project?.descriptionPl ||
                    'Zaawansowany serwer huba Direct Connect w C++20 obsługujący protokoły ADC i ADCS (TLS), migracje MariaDB v11 oraz utwardzony panel WebAdmin.'
                  : project?.descriptionEn ||
                    'High-assurance Direct Connect hub server in C++20 supporting ADC and ADCS (TLS), MariaDB v11 migrations, and a hardened TypeScript WebAdmin.'}
              </p>

              <div className="hero-actions" style={{ marginTop: 24 }}>
                <a
                  href={getProjectArchiveUrl(PROJECT_SLUG)}
                  onClick={handleArchiveDownloadClick}
                  className="btn btn-primary btn-lg"
                >
                  <Download size={17} />
                  <span>{isPl ? 'Pobierz źródła (.tar.gz)' : 'Download Source (.tar.gz)'}</span>
                </a>
                <a
                  href="https://github.com/adrianf87/dc24h.eu-high-starter"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-lg"
                >
                  <span>GitHub</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>

            <aside className="hub-connect-card">
              <div className="hub-card-header" style={{ marginBottom: 14 }}>
                <div className="hub-card-icon">
                  <Terminal size={20} />
                </div>
                <div>
                  <h2 className="hub-card-title">
                    {isPl ? 'Klonowanie i metadane repozytorium' : 'Clone & Live Mirror Metadata'}
                  </h2>
                  <p className="hub-card-subtitle">
                    {isPl
                      ? 'Zsynchronizowana kopia w katalogu backend/repositories'
                      : 'Synchronized mirror served from backend/repositories'}
                  </p>
                </div>
              </div>

              <div className="endpoint-card is-primary" style={{ marginBottom: 14 }}>
                <div className="endpoint-top">
                  <span className="tag tag-accent">HTTPS Clone</span>
                  <button type="button" className="copy-btn" onClick={() => void handleCopyClone()}>
                    {cloneCopied ? <Check size={13} /> : <Copy size={13} />}
                    <span>
                      {cloneCopied
                        ? isPl
                          ? 'Skopiowano!'
                          : 'Copied!'
                        : isPl
                          ? 'Kopiuj'
                          : 'Copy'}
                    </span>
                  </button>
                </div>
                <code className="endpoint-code">{CLONE_CMD}</code>
              </div>

              <div className="repo-meta-grid">
                <div className="repo-meta-box">
                  <span className="telemetry-label">{isPl ? 'Pliki / Katalogi' : 'Files / Dirs'}</span>
                  <strong className="telemetry-val">
                    {project ? `${project.stats.files} / ${project.stats.directories}` : '—'}
                  </strong>
                </div>
                <div className="repo-meta-box">
                  <span className="telemetry-label">{isPl ? 'Rozmiar kodu' : 'Source Size'}</span>
                  <strong className="telemetry-val">
                    {project ? formatBytes(project.stats.totalBytes) : '—'}
                  </strong>
                </div>
                <div className="repo-meta-box">
                  <span className="telemetry-label">{isPl ? 'Pobrania .tar.gz' : 'Downloads'}</span>
                  <strong className="telemetry-val">{project ? project.downloads : '—'}</strong>
                </div>
              </div>

              {project?.commit && (
                <div className="repo-commit-strip">
                  <GitCommitHorizontal size={15} className="repo-commit-icon" />
                  <div className="repo-commit-body">
                    <div className="repo-commit-top">
                      <code>{project.commit.shortSha}</code>
                      <span>{formatDate(project.commit.date, language)}</span>
                    </div>
                    <div className="repo-commit-msg">{project.commit.subject}</div>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      {project && project.languages.length > 0 && (
        <section className="content-section" style={{ paddingTop: 28 }}>
          <div className="container">
            <div className="surface-card lang-bar-card">
              <div className="lang-bar-header">
                <span className="section-eyebrow" style={{ marginBottom: 0 }}>
                  <Code2 size={14} />
                  {isPl ? 'Struktura języków w repozytorium' : 'Repository Language Breakdown'}
                </span>
                <span className="telemetry-label">
                  <HardDrive size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                  {formatBytes(project.stats.totalBytes)}
                </span>
              </div>

              <div className="lang-progress-track" role="img" aria-label="Language breakdown bar">
                {project.languages.map((lang) => (
                  <span
                    key={lang.name}
                    className="lang-progress-segment"
                    style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
                    title={`${lang.name}: ${lang.percent}%`}
                  />
                ))}
              </div>

              <div className="lang-legend">
                {project.languages.map((lang) => (
                  <span key={lang.name} className="lang-legend-item">
                    <span className="lang-dot" style={{ backgroundColor: lang.color }} />
                    <strong>{lang.name}</strong>
                    <span>{lang.percent}%</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {isPl ? 'Kluczowe moduły architektury' : 'Core Architecture & Subsystems'}
            </h2>
            <p className="section-subtitle">
              {isPl
                ? 'Przegląd głównych komponentów serwera dc24h.eu-high-starter dostępnych bezpośrednio w repozytorium.'
                : 'Overview of the core subsystems powering the dc24h.eu-high-starter Direct Connect hub server.'}
            </p>
          </div>

          <div className="cards-grid cols-2">
            {modules.map((mod) => {
              const Icon = mod.icon
              return (
                <article key={mod.title} className="surface-card">
                  <div className="arch-card-top">
                    <div className="card-icon-wrap">
                      <Icon size={20} />
                    </div>
                    <span className="tag tag-muted">{mod.tag}</span>
                  </div>
                  <h3>{mod.title}</h3>
                  <p>{mod.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="content-section" id="repository-browser">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">
              <FolderOpen size={14} />
              {isPl ? 'Przeglądarka plików na żywo z backendu' : 'Live Backend Repository Explorer'}
            </span>
            <h2 className="section-title">
              {isPl ? 'Przeglądaj wszystkie pliki projektu' : 'Browse All Repository Files'}
            </h2>
            <p className="section-subtitle">
              {isPl
                ? 'Wszystkie pliki repozytorium dc24h.eu-high-starter są zsynchronizowane w katalogu backendu i udostępniane przez bezpieczne REST API.'
                : 'All files from dc24h.eu-high-starter are mirrored in the backend directory and served dynamically via the secured REST API.'}
            </p>
          </div>

          <div className="filter-pills" style={{ marginBottom: 16 }}>
            {quickShortcuts.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`filter-pill ${
                  (item.type === 'dir' && currentDir === item.target) ||
                  (item.type === 'file' && selectedFile === item.target)
                    ? 'is-active'
                    : ''
                }`}
                onClick={() => handleShortcut(item)}
              >
                {item.type === 'dir' ? <Folder size={13} /> : <FileCode2 size={13} />}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="repo-explorer-grid">
            <div className="surface-card repo-tree-pane">
              <div className="repo-breadcrumbs" aria-label="Directory breadcrumb">
                <button
                  type="button"
                  className={`crumb-btn ${breadcrumbs.length === 0 ? 'is-current' : ''}`}
                  onClick={() => setCurrentDir('')}
                >
                  {PROJECT_SLUG}
                </button>
                {breadcrumbs.map((segment, index) => {
                  const targetPath = breadcrumbs.slice(0, index + 1).join('/')
                  const isLast = index === breadcrumbs.length - 1
                  return (
                    <span key={targetPath} className="crumb-part">
                      <ChevronRight size={13} className="crumb-sep" />
                      <button
                        type="button"
                        className={`crumb-btn ${isLast ? 'is-current' : ''}`}
                        onClick={() => setCurrentDir(targetPath)}
                      >
                        {segment}
                      </button>
                    </span>
                  )
                })}
              </div>

              <div className="repo-tree-list">
                {breadcrumbs.length > 0 && (
                  <button
                    type="button"
                    className="repo-entry-row"
                    onClick={() => setCurrentDir(breadcrumbs.slice(0, -1).join('/'))}
                  >
                    <span className="repo-entry-left">
                      <Folder size={15} className="entry-icon is-dir" />
                      <span>..</span>
                    </span>
                    <span className="repo-entry-size">{isPl ? 'Wyżej' : 'Up'}</span>
                  </button>
                )}

                {treeQuery.isLoading ? (
                  <div className="repo-loading-pad">
                    <div className="skeleton-line body" />
                    <div className="skeleton-line body" />
                    <div className="skeleton-line short" />
                  </div>
                ) : treeQuery.isError ? (
                  <div className="repo-loading-pad">
                    {isPl ? 'Nie udało się odczytać katalogu.' : 'Failed to load directory.'}
                  </div>
                ) : (
                  (treeQuery.data?.entries ?? []).map((entry) => {
                    const isSelected = entry.type === 'file' && entry.path === selectedFile
                    return (
                      <button
                        key={entry.path}
                        type="button"
                        className={`repo-entry-row ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => {
                          if (entry.type === 'dir') {
                            setCurrentDir(entry.path)
                          } else {
                            setSelectedFile(entry.path)
                          }
                        }}
                      >
                        <span className="repo-entry-left">
                          {entry.type === 'dir' ? (
                            <Folder size={15} className="entry-icon is-dir" />
                          ) : entry.extension === '.md' ? (
                            <FileText size={15} className="entry-icon is-doc" />
                          ) : (
                            <FileCode2 size={15} className="entry-icon is-code" />
                          )}
                          <span className="repo-entry-name">{entry.name}</span>
                        </span>
                        <span className="repo-entry-size">
                          {entry.type === 'dir' ? '' : formatBytes(entry.size)}
                        </span>
                      </button>
                    )
                  })
                )}
              </div>
            </div>

            <div className="surface-card repo-viewer-pane">
              <div className="repo-viewer-header">
                <div className="repo-viewer-meta">
                  <code className="repo-viewer-path">{selectedFile}</code>
                  {fileQuery.data && (
                    <span className="repo-viewer-stats">
                      {fileQuery.data.lines} {isPl ? 'linii' : 'lines'} •{' '}
                      {formatBytes(fileQuery.data.size)} • {fileQuery.data.language}
                    </span>
                  )}
                </div>
                <div className="repo-viewer-actions">
                  {fileQuery.data && !fileQuery.data.isBinary && (
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => void handleCopyFile()}
                    >
                      {fileCopied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{fileCopied ? (isPl ? 'Skopiowano' : 'Copied') : isPl ? 'Kopiuj' : 'Copy'}</span>
                    </button>
                  )}
                  <a
                    href={`https://github.com/adrianf87/dc24h.eu-high-starter/blob/main/${selectedFile}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="copy-btn"
                  >
                    <span>GitHub</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              {fileQuery.data?.truncated && (
                <div className="repo-truncated-notice">
                  {isPl
                    ? 'Podgląd ograniczony do pierwszych 256 KB pliku. Pobierz archiwum lub otwórz na GitHubie, aby zobaczyć całość.'
                    : 'Preview truncated to the first 256 KB. Download the archive or open on GitHub to view the complete file.'}
                </div>
              )}

              <div className="repo-code-scroll">
                {fileQuery.isLoading ? (
                  <div className="repo-loading-pad">
                    <div className="skeleton-line title" />
                    <div className="skeleton-line body" />
                    <div className="skeleton-line body" />
                    <div className="skeleton-line body" />
                  </div>
                ) : fileQuery.isError ? (
                  <div className="repo-loading-pad">
                    {isPl ? 'Nie udało się wczytać pliku.' : 'Unable to load file content.'}
                  </div>
                ) : fileQuery.data?.isBinary ? (
                  <div className="repo-loading-pad">
                    {isPl
                      ? 'Plik binarny — podgląd tekstowy niedostępny.'
                      : 'Binary file — text preview unavailable.'}
                  </div>
                ) : (
                  <table className="code-table">
                    <tbody>
                      {fileLines.map((line, index) => (
                        <tr key={index}>
                          <td className="code-ln">{index + 1}</td>
                          <td className="code-text">{line || ' '}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
