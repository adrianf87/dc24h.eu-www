const API_BASE = import.meta.env.VITE_API_URL || '/api'

export interface TelemetryDto {
  service: string
  online: boolean
  environment: string
  nodeVersion: string
  uptimeSeconds: number
  memoryRssMb: number
  database: {
    status: string
    latencyMs: number
    version: string
  }
  endpoints: {
    adcs: string
    nmdc: string
  }
  metrics: {
    threads: number
    replies: number
    downloads: number
    liveViewers: number
  }
  timestamp: string
}

export interface ContactPayload {
  name: string
  email: string
  topic: string
  message: string
  language: string
}

export interface ForumThreadDto {
  id: number
  category: 'announcements' | 'support' | 'clients' | 'general'
  pinned: boolean
  title: string
  body: string
  excerpt: string
  author: string
  role: string
  replies: number
  views: number
  likes: number
  createdAt: string
  updatedAt: string
}

export interface ForumReplyDto {
  id: number
  threadId: number
  author: string
  body: string
  createdAt: string
}

export interface CreateThreadPayload {
  title: string
  category: 'announcements' | 'support' | 'clients' | 'general'
  body: string
  author?: string
}

export interface CreateReplyPayload {
  author?: string
  body: string
}

export type ForumSort = 'latest' | 'popular' | 'views' | 'replies'

export interface ApiResult<T = unknown> {
  ok: boolean
  offline?: boolean
  data?: T
  error?: string
}

export async function fetchStatus(): Promise<TelemetryDto> {
  const response = await fetch(`${API_BASE}/status`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`Status HTTP ${response.status}`)
  }
  return (await response.json()) as TelemetryDto
}

export async function submitContactMessage(payload: ContactPayload): Promise<ApiResult> {
  try {
    const response = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      if (response.status === 404 || response.status === 502 || response.status === 503) {
        return { ok: false, offline: true }
      }
      const errBody = (await response.json().catch(() => ({}))) as { error?: string }
      return { ok: false, error: errBody.error || `HTTP ${response.status}` }
    }

    const data = await response.json().catch(() => ({}))
    return { ok: true, data }
  } catch {
    return { ok: false, offline: true }
  }
}

export async function fetchForumThreads(params?: {
  category?: string
  q?: string
  sort?: ForumSort
}): Promise<ForumThreadDto[]> {
  const query = new URLSearchParams()
  if (params?.category && params.category !== 'all') query.set('category', params.category)
  if (params?.q?.trim()) query.set('q', params.q.trim())
  if (params?.sort) query.set('sort', params.sort)

  const suffix = query.toString() ? `?${query.toString()}` : ''
  const response = await fetch(`${API_BASE}/forum/threads${suffix}`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const data = (await response.json()) as { threads: ForumThreadDto[] }
  return data.threads
}

export async function fetchForumThreadDetail(
  id: number
): Promise<{ thread: ForumThreadDto; replies: ForumReplyDto[] }> {
  const response = await fetch(`${API_BASE}/forum/threads/${id}`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(response.status === 404 ? 'NOT_FOUND' : `HTTP ${response.status}`)
  }
  return (await response.json()) as { thread: ForumThreadDto; replies: ForumReplyDto[] }
}

export async function createForumThread(
  payload: CreateThreadPayload
): Promise<ForumThreadDto> {
  const response = await fetch(`${API_BASE}/forum/threads`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    const errBody = (await response.json().catch(() => ({}))) as {
      error?: string
      details?: string[]
    }
    throw new Error(errBody.details?.[0] || errBody.error || `HTTP ${response.status}`)
  }
  const data = (await response.json()) as { thread: ForumThreadDto }
  return data.thread
}

export async function createForumReply(
  threadId: number,
  payload: CreateReplyPayload
): Promise<ForumReplyDto> {
  const response = await fetch(`${API_BASE}/forum/threads/${threadId}/replies`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    const errBody = (await response.json().catch(() => ({}))) as {
      error?: string
      details?: string[]
    }
    throw new Error(errBody.details?.[0] || errBody.error || `HTTP ${response.status}`)
  }
  const data = (await response.json()) as { reply: ForumReplyDto }
  return data.reply
}

export async function likeForumThread(threadId: number): Promise<{ id: number; likes: number }> {
  const response = await fetch(`${API_BASE}/forum/threads/${threadId}/like`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return (await response.json()) as { id: number; likes: number }
}

export async function fetchDownloadStats(): Promise<Record<string, number>> {
  const response = await fetch(`${API_BASE}/downloads`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const data = (await response.json()) as { stats: Record<string, number> }
  return data.stats
}

export interface ProjectLanguageStat {
  name: string
  bytes: number
  percent: number
  color: string
}

export interface ProjectTreeEntry {
  name: string
  path: string
  type: 'dir' | 'file'
  size: number
  extension: string
}

export interface ProjectDetailDto {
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
  downloads: number
  stats: {
    files: number
    directories: number
    totalBytes: number
  }
  commit: {
    sha: string
    shortSha: string
    date: string
    subject: string
  } | null
  languages: ProjectLanguageStat[]
  topEntries: ProjectTreeEntry[]
}

export interface ProjectFileDto {
  path: string
  name: string
  size: number
  lines: number
  language: string
  isBinary: boolean
  truncated: boolean
  content: string
}

export async function fetchProjectsList(): Promise<ProjectDetailDto[]> {
  const response = await fetch(`${API_BASE}/projects`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const data = (await response.json()) as { projects: ProjectDetailDto[] }
  return data.projects
}

export async function fetchProjectDetail(slug: string): Promise<ProjectDetailDto> {
  const response = await fetch(`${API_BASE}/projects/${encodeURIComponent(slug)}`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const data = (await response.json()) as { project: ProjectDetailDto }
  return data.project
}

export async function fetchProjectTree(
  slug: string,
  dirPath = ''
): Promise<{ path: string; entries: ProjectTreeEntry[] }> {
  const qs = dirPath ? `?path=${encodeURIComponent(dirPath)}` : ''
  const response = await fetch(`${API_BASE}/projects/${encodeURIComponent(slug)}/tree${qs}`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return (await response.json()) as { path: string; entries: ProjectTreeEntry[] }
}

export async function fetchProjectFile(slug: string, filePath: string): Promise<ProjectFileDto> {
  const response = await fetch(
    `${API_BASE}/projects/${encodeURIComponent(slug)}/file?path=${encodeURIComponent(filePath)}`,
    {
      headers: { Accept: 'application/json' },
    }
  )
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  const data = (await response.json()) as { file: ProjectFileDto }
  return data.file
}

export function getProjectArchiveUrl(slug: string): string {
  return `${API_BASE}/projects/${encodeURIComponent(slug)}/download`
}

export async function trackClientDownload(
  clientId: string
): Promise<{ clientId: string; clicks: number }> {
  const response = await fetch(`${API_BASE}/downloads/${encodeURIComponent(clientId)}/track`, {
    method: 'POST',
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return (await response.json()) as { clientId: string; clicks: number }
}
