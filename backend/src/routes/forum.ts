import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import type { ResultSetHeader } from 'mysql2/promise'
import { z } from 'zod'
import { getPool } from '../db.js'
import type { ForumReplyRow, ForumThreadRow } from '../db.js'

export const forumRouter = Router()

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many posts submitted. Please try again in a few minutes.' },
})

const likeLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many reactions. Please wait a moment.' },
})

const createThreadSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters').max(140),
  category: z.enum(['announcements', 'support', 'clients', 'general']),
  body: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000),
  author: z.string().trim().min(2).max(40).optional(),
})

const createReplySchema = z.object({
  author: z.string().trim().min(2).max(40).optional(),
  body: z.string().trim().min(3, 'Reply must be at least 3 characters').max(3000),
})

function serializeThread(row: ForumThreadRow) {
  return {
    id: row.id,
    category: row.category,
    pinned: Boolean(row.pinned),
    title: row.title,
    body: row.body,
    excerpt: row.body.length > 220 ? `${row.body.slice(0, 217)}...` : row.body,
    author: row.author,
    role: row.role,
    replies: row.replies_count,
    views: row.views,
    likes: row.likes_count ?? 0,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  }
}

forumRouter.get('/threads', async (req, res) => {
  const pool = getPool()
  const rawCategory = typeof req.query.category === 'string' ? req.query.category.trim() : ''
  const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  const rawSort = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'latest'

  const conditions: string[] = []
  const params: string[] = []

  if (
    rawCategory &&
    rawCategory !== 'all' &&
    ['announcements', 'support', 'clients', 'general'].includes(rawCategory)
  ) {
    conditions.push('category = ?')
    params.push(rawCategory)
  }

  if (rawQuery) {
    conditions.push('(title LIKE ? OR body LIKE ? OR author LIKE ?)')
    const pattern = `%${rawQuery}%`
    params.push(pattern, pattern, pattern)
  }

  let orderBy = 'pinned DESC, updated_at DESC, id DESC'
  if (rawSort === 'popular') {
    orderBy = 'pinned DESC, likes_count DESC, views DESC'
  } else if (rawSort === 'views') {
    orderBy = 'pinned DESC, views DESC, id DESC'
  } else if (rawSort === 'replies') {
    orderBy = 'pinned DESC, replies_count DESC, updated_at DESC'
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const sql = `
    SELECT id, category, pinned, title, body, author, role, replies_count, views, likes_count, created_at, updated_at
    FROM forum_threads
    ${whereClause}
    ORDER BY ${orderBy}
    LIMIT 100
  `

  const [rows] = await pool.query<ForumThreadRow[]>(sql, params)
  res.json({ threads: rows.map(serializeThread) })
})

forumRouter.get('/threads/:id', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10)
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid thread ID' })
    return
  }

  const pool = getPool()
  const [rows] = await pool.query<ForumThreadRow[]>(
    `SELECT id, category, pinned, title, body, author, role, replies_count, views, likes_count, created_at, updated_at
     FROM forum_threads WHERE id = ?`,
    [id]
  )

  const existing = rows[0]
  if (!existing) {
    res.status(404).json({ error: 'Thread not found' })
    return
  }

  await pool.execute('UPDATE forum_threads SET views = views + 1 WHERE id = ?', [id])

  const [replies] = await pool.query<ForumReplyRow[]>(
    `SELECT id, thread_id, author, body, created_at
     FROM forum_replies WHERE thread_id = ? ORDER BY id ASC`,
    [id]
  )

  res.json({
    thread: serializeThread({ ...existing, views: existing.views + 1 }),
    replies: replies.map((r) => ({
      id: r.id,
      threadId: r.thread_id,
      author: r.author,
      body: r.body,
      createdAt: new Date(r.created_at).toISOString(),
    })),
  })
})

forumRouter.post('/threads', writeLimiter, async (req, res) => {
  const parsed = createThreadSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.issues.map((issue) => issue.message),
    })
    return
  }

  const { title, category, body } = parsed.data
  const author = parsed.data.author || 'Community Member'

  const pool = getPool()
  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO forum_threads (category, pinned, title, body, author, role)
     VALUES (?, 0, ?, ?, ?, 'Member')`,
    [category, title, body, author]
  )

  const [insertedRows] = await pool.query<ForumThreadRow[]>(
    `SELECT id, category, pinned, title, body, author, role, replies_count, views, likes_count, created_at, updated_at
     FROM forum_threads WHERE id = ?`,
    [result.insertId]
  )

  res.status(201).json({ thread: serializeThread(insertedRows[0]) })
})

forumRouter.post('/threads/:id/like', likeLimiter, async (req, res) => {
  const id = Number.parseInt(String(req.params.id), 10)
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid thread ID' })
    return
  }

  const pool = getPool()
  const [updateResult] = await pool.execute<ResultSetHeader>(
    'UPDATE forum_threads SET likes_count = likes_count + 1 WHERE id = ?',
    [id]
  )

  if (updateResult.affectedRows === 0) {
    res.status(404).json({ error: 'Thread not found' })
    return
  }

  const [rows] = await pool.query<ForumThreadRow[]>(
    'SELECT likes_count FROM forum_threads WHERE id = ?',
    [id]
  )
  res.json({ id, likes: rows[0]?.likes_count ?? 1 })
})

forumRouter.post('/threads/:id/replies', writeLimiter, async (req, res) => {
  const id = Number.parseInt(String(req.params.id), 10)
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid thread ID' })
    return
  }

  const parsed = createReplySchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.issues.map((issue) => issue.message),
    })
    return
  }

  const pool = getPool()
  const [threadRows] = await pool.query<ForumThreadRow[]>(
    'SELECT id FROM forum_threads WHERE id = ?',
    [id]
  )
  if (threadRows.length === 0) {
    res.status(404).json({ error: 'Thread not found' })
    return
  }

  const author = parsed.data.author || 'Community Member'
  const [result] = await pool.execute<ResultSetHeader>(
    'INSERT INTO forum_replies (thread_id, author, body) VALUES (?, ?, ?)',
    [id, author, parsed.data.body]
  )

  await pool.execute(
    'UPDATE forum_threads SET replies_count = replies_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [id]
  )

  const [replyRows] = await pool.query<ForumReplyRow[]>(
    'SELECT id, thread_id, author, body, created_at FROM forum_replies WHERE id = ?',
    [result.insertId]
  )

  const reply = replyRows[0]
  res.status(201).json({
    reply: {
      id: reply.id,
      threadId: reply.thread_id,
      author: reply.author,
      body: reply.body,
      createdAt: new Date(reply.created_at).toISOString(),
    },
  })
})
