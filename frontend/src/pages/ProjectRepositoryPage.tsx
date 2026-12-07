import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  Code2,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
  GitBranch,
  GitCommitHorizontal,
  HardDrive,
  Search,
  Terminal,
} from 'lucide-react'
import { useToast } from '../components/ToastContext'
import { getProjectCatalogEntry, PROJECT_CATALOG } from '../data/projects'
import { usePageMeta } from '../hooks/usePageMeta'
import { useLanguage } from '../i18n/LanguageContext'
import { renderRepoMarkdown } from '../lib/markdown'
import {
  fetchProjectDetail,
  fetchProjectFile,
  fetchProjectTree,
  getProjectArchiveUrl,
} from '../services/api'
import { NotFoundPage } from './NotFoundPage'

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

function MarkdownPreview({
  content,
  repoUrl,
  filePath,
}: {
  content: string
  repoUrl: string
  filePath: string
}) {
  const html = useMemo(
    () => renderRepoMarkdown(content, repoUrl, filePath),
    [content, repoUrl, filePath]
  )
  return <div className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />
}

export function ProjectRepositoryPage() {
  const { slug = 'dc24h.eu-high-starter' } = useParams<{ slug: string }>()
  const catalogEntry = getProjectCatalogEntry(slug)

  if (!catalogEntry) {
    return <NotFoundPage />
  }

  return <ProjectRepositoryView key={catalogEntry.slug} slug={catalogEntry.slug} />
}

function ProjectRepositoryView({ slug }: { slug: string }) {
  const catalogEntry = getProjectCatalogEntry(slug)!
  const { language } = useLanguage()
  const { notify } = useToast()
  const queryClient = useQueryClient()
  const isPl = language === 'pl-PL'

  const [currentDir, setCurrentDir] = useState('')
  const [selectedFile, setSelectedFile] = useState('README.md')
  const [treeFilter, setTreeFilter] = useState('')
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview')
  const [cloneCopied, setCloneCopied] = useState(false)
  const [fileCopied, setFileCopied] = useState(false)

  usePageMeta(
    catalogEntry.title,
    isPl ? catalogEntry.taglinePl : catalogEntry.taglineEn
  )

  const detailQuery = useQuery({
    queryKey: ['project-detail', slug],
    queryFn: () => fetchProjectDetail(slug),
    staleTime: 30_000,
  })

  const treeQuery = useQuery({
    queryKey: ['project-tree', slug, currentDir],
    queryFn: () => fetchProjectTree(slug, currentDir),
    staleTime: 60_000,
  })

  const fileQuery = useQuery({
    queryKey: ['project-file', slug, selectedFile],
    queryFn: () => fetchProjectFile(slug, selectedFile),
    enabled: Boolean(selectedFile),
    staleTime: 60_000,
  })

  const project = detailQuery.data
  const repoUrl = project?.repoUrl || catalogEntry.repoUrl
  const cloneCmd = `git clone ${repoUrl}.git`
  const breadcrumbs = currentDir ? currentDir.split('/').filter(Boolean) : []
  const modules = isPl ? catalogEntry.modulesPl : catalogEntry.modulesEn
  const HeroIcon = catalogEntry.icon

  const filteredEntries = useMemo(() => {
    const entries = treeQuery.data?.entries ?? []
    const q = treeFilter.trim().toLowerCase()
    if (!q) return entries
    return entries.filter((entry) => entry.name.toLowerCase().includes(q))
  }, [treeFilter, treeQuery.data?.entries])

  const fileData = fileQuery.data
  const fileContent = fileData?.content ?? ''
  const filePath = fileData?.path ?? ''
  const fileIsBinary = fileData?.isBinary ?? false

  const isMarkdownFile =
    selectedFile.toLowerCase().endsWith('.md') || fileData?.language === 'markdown'

  const fileLines = useMemo(
    () => (fileContent ? fileContent.split('\n') : []),
    [fileContent]
  )

  async function handleCopyClone() {
    try {
      await navigator.clipboard.writeText(cloneCmd)
      setCloneCopied(true)
      notify(isPl ? 'Skopiowano komendę git clone' : 'Copied git clone command', 'success')
      window.setTimeout(() => setCloneCopied(false), 2000)
    } catch {
      notify(cloneCmd, 'info')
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
    setTreeFilter('')
    if (item.type === 'dir') {
      setCurrentDir(item.target)
    } else {
      const parts = item.target.split('/')
      setCurrentDir(parts.length > 1 ? parts.slice(0, -1).join('/') : '')
      setSelectedFile(item.target)
      if (item.target.toLowerCase().endsWith('.md')) {
        setViewMode('preview')
      }
    }
  }

  function handleArchiveDownloadClick() {
    notify(
      isPl
        ? `Rozpoczęto pobieranie archiwum ${slug}-main.tar.gz`
        : `Downloading ${slug}-main.tar.gz archive...`,
      'info'
    )
    window.setTimeout(() => {
      void queryClient.invalidateQueries({ queryKey: ['project-detail', slug] })
    }, 1500)
  }

  return (
    <div className="page-stack">
      <section className="page-hero">
        <div className="container">
          <div className="repo-top-nav">
            <Link to="/project" className="back-link" viewTransition>
              <ArrowLeft size={16} />
              <span>{isPl ? 'Przegląd projektów' : 'All Projects'}</span>
            </Link>

            <div className="repo-switcher-pills" role="navigation" aria-label="Switch repository">
              {PROJECT_CATALOG.map((item) => {
                const SwitchIcon = item.icon
                return (
                  <Link
                    key={item.slug}
                    to={`/project/${item.slug}`}
                    viewTransition
                    className={`filter-pill ${item.slug === slug ? 'is-active' : ''}`}
                  >
                    <SwitchIcon size={13} />
                    <span>{item.title}</span>
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="repo-hero-grid">
            <div>
              <div className="repo-badge-row">
                <span className="page-badge" style={{ marginBottom: 0 }}>
                  <HeroIcon size={14} />
                  {project?.version || catalogEntry.badge} • {project?.license || 'GNU GPLv3'}
                </span>
                <span className="inline-badge">
                  <GitBranch size={13} />
                  {project?.branch || 'main'}
                </span>
              </div>

              <h1 className="page-title" style={{ marginTop: 16 }}>
                {catalogEntry.title}
              </h1>
              <p className="hero-subtitle" style={{ marginBottom: 12 }}>
                {isPl
                  ? project?.taglinePl || catalogEntry.taglinePl
                  : project?.taglineEn || catalogEntry.taglineEn}
              </p>
              <p className="page-subtitle">
                {isPl ? project?.descriptionPl : project?.descriptionEn}
              </p>

              <div className="hero-actions" style={{ marginTop: 24 }}>
                <a
                  href={getProjectArchiveUrl(slug)}
                  onClick={handleArchiveDownloadClick}
                  className="btn btn-primary btn-lg"
                >
                  <Download size={17} />
                  <span>{isPl ? 'Pobierz źródła (.tar.gz)' : 'Download Source (.tar.gz)'}</span>
                </a>
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-lg"
                >
                  <span>GitHub</span>
                  <ExternalLink size={16} />
                </a>
                <a href="#repository-browser" className="btn btn-ghost btn-lg">
                  <FolderOpen size={17} />
                  <span>{isPl ? 'Przeglądaj pliki' : 'Browse Files'}</span>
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
                    {isPl ? 'Klonowanie i metadane na żywo' : 'Clone & Live Mirror Metadata'}
                  </h2>
                  <p className="hub-card-subtitle">
                    {isPl
                      ? `Zsynchronizowana kopia w backend/repositories/${slug}`
                      : `Synchronized mirror in backend/repositories/${slug}`}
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
                <code className="endpoint-code">{cloneCmd}</code>
              </div>

              <div className="repo-meta-grid">
                <div className="repo-meta-box">
                  <span className="telemetry-label">
                    {isPl ? 'Pliki / Katalogi' : 'Files / Dirs'}
                  </span>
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
            <span className="section-eyebrow">
              <Cpu size={14} />
              {isPl ? 'Architektura' : 'Architecture'}
            </span>
            <h2 className="section-title">
              {isPl ? 'Kluczowe moduły projektu' : 'Core Architecture & Subsystems'}
            </h2>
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
              {isPl ? 'Przeglądarka kodu i dokumentacji na żywo' : 'Live Code & Docs Explorer'}
            </span>
            <h2 className="section-title">
              {isPl ? 'Przeglądaj wszystkie pliki repozytorium' : 'Browse All Repository Files'}
            </h2>
            <p className="section-subtitle">
              {isPl
                ? 'Pliki Markdown (jak README.md czy dokumentacja) renderują się automatycznie z możliwością przełączenia na surowy kod.'
                : 'Markdown documents such as README.md render automatically with an instant toggle to inspect raw source.'}
            </p>
          </div>

          <div className="filter-pills" style={{ marginBottom: 16 }}>
            {catalogEntry.shortcuts.map((item) => (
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
                  onClick={() => {
                    setCurrentDir('')
                    setTreeFilter('')
                  }}
                >
                  {slug}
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
                        onClick={() => {
                          setCurrentDir(targetPath)
                          setTreeFilter('')
                        }}
                      >
                        {segment}
                      </button>
                    </span>
                  )
                })}
              </div>

              <div className="repo-tree-filter">
                <Search size={14} className="repo-tree-filter-icon" />
                <input
                  type="search"
                  value={treeFilter}
                  onChange={(e) => setTreeFilter(e.target.value)}
                  placeholder={isPl ? 'Filtruj pliki w katalogu...' : 'Filter files in folder...'}
                  className="repo-tree-filter-input"
                  aria-label={isPl ? 'Filtruj pliki' : 'Filter files'}
                />
              </div>

              <div className="repo-tree-list">
                {breadcrumbs.length > 0 && !treeFilter && (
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
                ) : filteredEntries.length === 0 ? (
                  <div className="repo-loading-pad">
                    {isPl ? 'Brak plików pasujących do filtra.' : 'No matching files in folder.'}
                  </div>
                ) : (
                  filteredEntries.map((entry) => {
                    const isSelected = entry.type === 'file' && entry.path === selectedFile
                    return (
                      <button
                        key={entry.path}
                        type="button"
                        className={`repo-entry-row ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => {
                          if (entry.type === 'dir') {
                            setCurrentDir(entry.path)
                            setTreeFilter('')
                          } else {
                            setSelectedFile(entry.path)
                            if (entry.extension === '.md') {
                              setViewMode('preview')
                            }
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
                  {isMarkdownFile && fileQuery.data && !fileQuery.data.isBinary && (
                    <div className="segmented-toggle" role="group" aria-label="View mode">
                      <button
                        type="button"
                        className={`segmented-btn ${viewMode === 'preview' ? 'is-active' : ''}`}
                        onClick={() => setViewMode('preview')}
                      >
                        <Eye size={13} />
                        <span>{isPl ? 'Podgląd' : 'Preview'}</span>
                      </button>
                      <button
                        type="button"
                        className={`segmented-btn ${viewMode === 'raw' ? 'is-active' : ''}`}
                        onClick={() => setViewMode('raw')}
                      >
                        <BookOpen size={13} />
                        <span>{isPl ? 'Kod' : 'Raw'}</span>
                      </button>
                    </div>
                  )}

                  {fileQuery.data && !fileQuery.data.isBinary && (
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => void handleCopyFile()}
                    >
                      {fileCopied ? <Check size={13} /> : <Copy size={13} />}
                      <span>
                        {fileCopied
                          ? isPl
                            ? 'Skopiowano'
                            : 'Copied'
                          : isPl
                            ? 'Kopiuj'
                            : 'Copy'}
                      </span>
                    </button>
                  )}

                  <a
                    href={`${repoUrl}/blob/main/${selectedFile}`}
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

              {isMarkdownFile && viewMode === 'preview' && fileContent && !fileIsBinary ? (
                <div className="repo-markdown-scroll">
                  <MarkdownPreview content={fileContent} repoUrl={repoUrl} filePath={filePath} />
                </div>
              ) : (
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
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
