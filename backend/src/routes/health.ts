import { Router } from 'express'
import type { RowDataPacket } from 'mysql2/promise'
import { config } from '../config.js'
import { getPool, pingDatabase } from '../db.js'

export const healthRouter = Router()

const startedAt = Date.now()

healthRouter.get('/health', async (_req, res) => {
  try {
    const dbLatencyMs = await pingDatabase()
    res.status(200).json({
      status: 'ok',
      service: 'dc24h-www-backend',
      environment: config.nodeEnv,
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      database: {
        status: 'connected',
        latencyMs: dbLatencyMs,
      },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[dc24h-backend] Healthcheck DB error:', error)
    res.status(503).json({
      status: 'degraded',
      service: 'dc24h-www-backend',
      environment: config.nodeEnv,
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      database: {
        status: 'disconnected',
      },
      timestamp: new Date().toISOString(),
    })
  }
})

healthRouter.get('/status', async (_req, res) => {
  const pool = getPool()
  const [threadRows] = await pool.query<Array<RowDataPacket & { count: number }>>(
    'SELECT COUNT(*) AS count FROM forum_threads'
  )
  const [replyRows] = await pool.query<Array<RowDataPacket & { count: number }>>(
    'SELECT COUNT(*) AS count FROM forum_replies'
  )

  res.json({
    service: 'DC24H.EU Direct Connect',
    online: true,
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    endpoints: {
      adcs: 'adcs://hub.dc24h.eu:2780',
      nmdc: 'dchub://hub.dc24h.eu:411',
    },
    forum: {
      threads: threadRows[0]?.count ?? 0,
      replies: replyRows[0]?.count ?? 0,
    },
    timestamp: new Date().toISOString(),
  })
})
