const API_BASE = import.meta.env.VITE_API_URL || '/api'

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
  createdAt: string
  updatedAt: string
}

export interface CreateThreadPayload {
  title: string
  category: 'announcements' | 'support' | 'clients' | 'general'
  body: string
  author?: string
}

export interface ApiResult<T = unknown> {
  ok: boolean
  offline?: boolean
  data?: T
  error?: string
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

export async function fetchForumThreads(): Promise<ApiResult<{ threads: ForumThreadDto[] }>> {
  try {
    const response = await fetch(`${API_BASE}/forum/threads`, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) {
      return { ok: false, offline: response.status >= 500 || response.status === 404 }
    }
    const data = (await response.json()) as { threads: ForumThreadDto[] }
    return { ok: true, data }
  } catch {
    return { ok: false, offline: true }
  }
}

export async function createForumThread(
  payload: CreateThreadPayload
): Promise<ApiResult<{ thread: ForumThreadDto }>> {
  try {
    const response = await fetch(`${API_BASE}/forum/threads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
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
    const data = (await response.json()) as { thread: ForumThreadDto }
    return { ok: true, data }
  } catch {
    return { ok: false, offline: true }
  }
}
