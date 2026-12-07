import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { getPool } from '../db.js'
import type { DownloadStatRow } from '../db.js'

export const downloadsRouter = Router()

const ALLOWED_CLIENT_IDS = new Set(['airdcpp', 'dcpp', 'eiskaltdcpp', 'apexdc'])

const trackLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
})

downloadsRouter.get('/', async (_req, res) => {
  const pool = getPool()
  const [rows] = await pool.query<DownloadStatRow[]>(
    'SELECT client_id, clicks, updated_at FROM download_stats'
  )

  const stats: Record<string, number> = {}
  for (const row of rows) {
    stats[row.client_id] = row.clicks
  }

  res.json({ stats })
})

downloadsRouter.post('/:clientId/track', trackLimiter, async (req, res) => {
  const clientId = String(req.params.clientId || '').trim().toLowerCase()
  if (!ALLOWED_CLIENT_IDS.has(clientId)) {
    res.status(400).json({ error: 'Unknown client ID' })
    return
  }

  const pool = getPool()
  await pool.execute(
    `INSERT INTO download_stats (client_id, clicks) VALUES (?, 1)
     ON DUPLICATE KEY UPDATE clicks = clicks + 1`,
    [clientId]
  )

  const [rows] = await pool.query<DownloadStatRow[]>(
    'SELECT clicks FROM download_stats WHERE client_id = ?',
    [clientId]
  )

  res.json({
    clientId,
    clicks: rows[0]?.clicks ?? 1,
  })
})
