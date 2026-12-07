import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import type { ResultSetHeader } from 'mysql2/promise'
import { z } from 'zod'
import { getPool } from '../db.js'

export const contactRouter = Router()

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many contact requests. Please wait a few minutes and try again.' },
})

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Valid email address is required').max(160),
  topic: z.enum(['general', 'hubAccess', 'technical', 'partnership']).default('general'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000),
  language: z.enum(['en-US', 'pl-PL']).default('en-US'),
})

contactRouter.post('/', contactLimiter, async (req, res) => {
  const parsed = contactSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: parsed.error.issues.map((issue) => issue.message),
    })
    return
  }

  const { name, email, topic, message, language } = parsed.data
  const clientIp = (req.ip || '').slice(0, 64)
  const userAgent = (req.get('user-agent') || '').slice(0, 250)

  const pool = getPool()
  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO contact_messages (name, email, topic, message, language, client_ip, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, email, topic, message, language, clientIp, userAgent]
  )

  res.status(201).json({
    ok: true,
    id: result.insertId,
    receivedAt: new Date().toISOString(),
  })
})
