import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { config } from '../config.js'

export interface ManagedProjectDefinition {
  slug: string
  name: string
  repoUrl: string
  branch: string
  license: string
  version: string
  taglineEn: string
  taglinePl: string
  descriptionEn: string
  descriptionPl: string
}

export const MANAGED_PROJECTS: Record<string, ManagedProjectDefinition> = {
  'dc24h.eu-high-starter': {
    slug: 'dc24h.eu-high-starter',
    name: 'dc24h.eu-high-starter',
    repoUrl: 'https://github.com/adrianf87/dc24h.eu-high-starter',
    branch: 'main',
    license: 'GNU GPLv3',
    version: 'beta-0.9.20',
    taglineEn: 'C++20 Direct Connect Hub Server for Linux (ADC / ADCS TLS)',
    taglinePl: 'Serwer Huba Direct Connect w C++20 dla Linux (ADC / ADCS TLS)',
    descriptionEn:
      'High-assurance Direct Connect hub server implemented in C++20 for Debian and Ubuntu Linux, supporting ADC and TLS-encrypted ADCS protocols, MariaDB v11 account/ban/audit schema, hardened TypeScript WebAdmin, and extensive CI & security verification.',
    descriptionPl:
      'Zaawansowany serwer huba Direct Connect napisany w C++20 dla Linux (Debian i Ubuntu), obsługujący protokoły ADC i szyfrowany ADCS (TLS), migracje MariaDB v11 (konta, role, bany, audyt), utwardzony panel WebAdmin w TypeScript oraz rozbudowane testy bezpieczeństwa.',
  },
  'dc24h.eu-www': {
    slug: 'dc24h.eu-www',
    name: 'dc24h.eu-www',
    repoUrl: 'https://github.com/adrianf87/dc24h.eu-www',
    branch: 'main',
    license: 'GNU GPLv3',
    version: 'v2.0',
    taglineEn: 'Bilingual web portal: React 19 + Vite frontend, Express 5 + MariaDB backend',
    taglinePl: 'Dwujęzyczny portal WWW: frontend React 19 + Vite, backend Express 5 + MariaDB',
    descriptionEn:
      'Source code of the DC24H.EU website you are browsing right now: a TypeScript React 19 single-page app built with Vite, served by an Express 5 API with MariaDB, live Server-Sent Events telemetry, community forum, repository explorer, PM2 process management, and an Apache2 TLS reverse proxy over IPv4 and IPv6.',
    descriptionPl:
      'Kod źródłowy strony DC24H.EU, którą właśnie przeglądasz: aplikacja SPA w React 19 i TypeScript budowana przez Vite, serwowana przez API Express 5 z MariaDB, z telemetrią na żywo (Server-Sent Events), forum społeczności, przeglądarką repozytoriów, zarządzaniem procesem przez PM2 oraz odwrotnym proxy Apache2 z TLS przez IPv4 i IPv6.',
  },
}

export interface RepoLanguageStat {
  name: string
  bytes: number
  percent: number
  color: string
}

export interface RepoTreeEntry {
  name: string
  path: string
  type: 'dir' | 'file'
  size: number
  extension: string
}

export interface RepoCommitInfo {
  sha: string
  shortSha: string
  date: string
  subject: string
}

export interface ProjectSummary {
  slug: string
  name: string
  repoUrl: string
  branch: string
  license: string
  version: string
  taglineEn: string
  taglinePl: string
  descriptionEn: string
  descriptionPl: string
  available: boolean
  stats: {
    files: number
    directories: number
    totalBytes: number
  }
  commit: RepoCommitInfo | null
  languages: RepoLanguageStat[]
  topEntries: RepoTreeEntry[]
}

const LANGUAGE_MAP: Record<string, { name: string; color: string }> = {
  '.cpp': { name: 'C++', color: '#38bdf8' },
  '.cc': { name: 'C++', color: '#38bdf8' },
  '.cxx': { name: 'C++', color: '#38bdf8' },
  '.hpp': { name: 'C++', color: '#38bdf8' },
  '.h': { name: 'C / C++', color: '#38bdf8' },
  '.c': { name: 'C', color: '#60a5fa' },
  '.py': { name: 'Python', color: '#34d399' },
  '.ts': { name: 'TypeScript', color: '#818cf8' },
  '.tsx': { name: 'TypeScript', color: '#818cf8' },
  '.js': { name: 'JavaScript', color: '#fbbf24' },
  '.mjs': { name: 'JavaScript', color: '#fbbf24' },
  '.cmake': { name: 'CMake', color: '#f472b6' },
  '.sql': { name: 'SQL', color: '#fb923c' },
  '.css': { name: 'CSS', color: '#a78bfa' },
  '.sh': { name: 'Shell', color: '#4ade80' },
}

const FILE_LANG_HINT: Record<string, string> = {
  '.cpp': 'cpp',
  '.hpp': 'cpp',
  '.h': 'cpp',
  '.c': 'c',
  '.py': 'python',
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.js': 'javascript',
  '.mjs': 'javascript',
  '.json': 'json',
  '.sql': 'sql',
  '.md': 'markdown',
  '.yml': 'yaml',
  '.yaml': 'yaml',
  '.sh': 'bash',
  '.cmake': 'cmake',
  '.css': 'css',
  '.html': 'html',
  '.ini': 'ini',
  '.conf': 'apache',
  '.example': 'ini',
}

const MAX_FILE_PREVIEW_BYTES = 256 * 1024
const CACHE_TTL_MS = 60_000

const summaryCache = new Map<string, { expiresAt: number; data: ProjectSummary }>()

export function getProjectDefinition(slug: string): ManagedProjectDefinition | null {
  return MANAGED_PROJECTS[slug] ?? null
}

export function getProjectRoot(slug: string): string | null {
  const def = getProjectDefinition(slug)
  if (!def) return null
  return path.resolve(config.projectsDir, def.slug)
}

export function resolveSafeRepoPath(slug: string, relPath = ''): string | null {
  const repoRoot = getProjectRoot(slug)
  if (!repoRoot || !fs.existsSync(repoRoot)) return null

  const cleaned = relPath.replace(/\\/g, '/').replace(/^\/+/, '').trim()
  if (cleaned.includes('\0')) return null

  const segments = cleaned ? cleaned.split('/').filter(Boolean) : []
  if (segments.some((seg) => seg === '..' || seg === '.' || seg === '.git')) {
    return null
  }

  const resolved = path.resolve(repoRoot, ...segments)
  const rootWithSep = repoRoot.endsWith(path.sep) ? repoRoot : `${repoRoot}${path.sep}`
  if (resolved !== repoRoot && !resolved.startsWith(rootWithSep)) {
    return null
  }

  return resolved
}

function readGitCommit(repoRoot: string): RepoCommitInfo | null {
  try {
    const out = execFileSync(
      'git',
      ['-C', repoRoot, 'log', '-1', '--format=%H|%h|%cI|%s'],
      { encoding: 'utf8', timeout: 3000 }
    ).trim()
    const [sha, shortSha, date, ...subjectParts] = out.split('|')
    if (!sha || !shortSha) return null
    return {
      sha,
      shortSha,
      date: date || '',
      subject: subjectParts.join('|') || '',
    }
  } catch {
    return null
  }
}

export function listProjectDirectory(slug: string, relPath = ''): RepoTreeEntry[] | null {
  const targetDir = resolveSafeRepoPath(slug, relPath)
  if (!targetDir || !fs.existsSync(targetDir)) return null

  const stat = fs.statSync(targetDir)
  if (!stat.isDirectory()) return null

  const normalizedPrefix = relPath.replace(/\\/g, '/').replace(/^\/+|\/+$/g, '')
  const dirents = fs.readdirSync(targetDir, { withFileTypes: true })
  const entries: RepoTreeEntry[] = []

  for (const dirent of dirents) {
    if (dirent.name === '.git') continue
    if (dirent.isSymbolicLink()) continue

    const entryPath = normalizedPrefix ? `${normalizedPrefix}/${dirent.name}` : dirent.name
    const fullPath = path.join(targetDir, dirent.name)

    if (dirent.isDirectory()) {
      entries.push({
        name: dirent.name,
        path: entryPath,
        type: 'dir',
        size: 0,
        extension: '',
      })
    } else if (dirent.isFile()) {
      const fstat = fs.statSync(fullPath)
      entries.push({
        name: dirent.name,
        path: entryPath,
        type: 'file',
        size: fstat.size,
        extension: path.extname(dirent.name).toLowerCase(),
      })
    }
  }

  entries.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'dir' ? -1 : 1
    return a.name.localeCompare(b.name)
  })

  return entries
}

export function readProjectFile(slug: string, relPath: string) {
  const targetFile = resolveSafeRepoPath(slug, relPath)
  if (!targetFile || !fs.existsSync(targetFile)) return null

  const stat = fs.lstatSync(targetFile)
  if (!stat.isFile() || stat.isSymbolicLink()) return null

  const readLength = Math.min(stat.size, MAX_FILE_PREVIEW_BYTES)
  const buffer = Buffer.alloc(readLength)
  const fd = fs.openSync(targetFile, 'r')
  try {
    fs.readSync(fd, buffer, 0, readLength, 0)
  } finally {
    fs.closeSync(fd)
  }

  const isBinary = buffer.includes(0)
  const ext = path.extname(targetFile).toLowerCase()
  const baseName = path.basename(targetFile)
  const language =
    baseName === 'CMakeLists.txt' ? 'cmake' : FILE_LANG_HINT[ext] || 'text'

  const content = isBinary ? '' : buffer.toString('utf8')
  const lines = isBinary ? 0 : content.split('\n').length

  return {
    path: relPath.replace(/\\/g, '/').replace(/^\/+/, ''),
    name: baseName,
    size: stat.size,
    lines,
    language,
    isBinary,
    truncated: stat.size > MAX_FILE_PREVIEW_BYTES,
    content,
  }
}

export function getProjectSummary(slug: string): ProjectSummary | null {
  const def = getProjectDefinition(slug)
  if (!def) return null

  const cached = summaryCache.get(slug)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data
  }

  const repoRoot = getProjectRoot(slug)
  if (!repoRoot || !fs.existsSync(repoRoot)) {
    return {
      ...def,
      available: false,
      stats: { files: 0, directories: 0, totalBytes: 0 },
      commit: null,
      languages: [],
      topEntries: [],
    }
  }

  let files = 0
  let directories = 0
  let totalBytes = 0
  const langBytes = new Map<string, { bytes: number; color: string }>()

  const walk = (dir: string) => {
    const dirents = fs.readdirSync(dir, { withFileTypes: true })
    for (const dirent of dirents) {
      if (dirent.name === '.git' || dirent.isSymbolicLink()) continue
      const fullPath = path.join(dir, dirent.name)
      if (dirent.isDirectory()) {
        directories += 1
        walk(fullPath)
      } else if (dirent.isFile()) {
        files += 1
        const size = fs.statSync(fullPath).size
        totalBytes += size
        const ext = path.extname(dirent.name).toLowerCase()
        const mapped =
          dirent.name === 'CMakeLists.txt'
            ? { name: 'CMake', color: '#f472b6' }
            : LANGUAGE_MAP[ext]
        if (mapped) {
          const prev = langBytes.get(mapped.name)
          langBytes.set(mapped.name, {
            bytes: (prev?.bytes ?? 0) + size,
            color: mapped.color,
          })
        }
      }
    }
  }

  walk(repoRoot)

  const totalCodeBytes = Array.from(langBytes.values()).reduce((sum, item) => sum + item.bytes, 0)
  const languages: RepoLanguageStat[] = Array.from(langBytes.entries())
    .map(([name, info]) => ({
      name,
      bytes: info.bytes,
      color: info.color,
      percent: totalCodeBytes > 0 ? Math.round((info.bytes / totalCodeBytes) * 1000) / 10 : 0,
    }))
    .filter((item) => item.percent >= 0.5)
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 7)

  const summary: ProjectSummary = {
    ...def,
    available: true,
    stats: {
      files,
      directories,
      totalBytes,
    },
    commit: readGitCommit(repoRoot),
    languages,
    topEntries: listProjectDirectory(slug, '') ?? [],
  }

  summaryCache.set(slug, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    data: summary,
  })

  return summary
}

export function listAllProjects(): ProjectSummary[] {
  return Object.keys(MANAGED_PROJECTS)
    .map((slug) => getProjectSummary(slug))
    .filter((item): item is ProjectSummary => item !== null)
}
