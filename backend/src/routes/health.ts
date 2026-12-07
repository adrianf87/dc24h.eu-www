import { Router } from 'express'
import type { RowDataPacket } from 'mysql2/promise'
import { config } from '../config.js'
import { getPool, pingDatabase } from '../db.js'

export const healthRouter = Router()

const startedAt = Date.now()
let activeSseClients = 0

async function collectTelemetry() {
  const pool = getPool()
  const dbPing = await pingDatabase()

  const [threadRows] = await pool.query<Array<RowDataPacket & { count: number }>>(
    'SELECT COUNT(*) AS count FROM forum_threads'
  )
  const [replyRows] = await pool.query<Array<RowDataPacket & { count: number }>>(
    'SELECT COUNT(*) AS count FROM forum_replies'
  )
  const [dlRows] = await pool.query<Array<RowDataPacket & { total: number | null }>>(
    'SELECT COALESCE(SUM(clicks), 0) AS total FROM download_stats'
  )

  const memUsage = process.memoryUsage()

  return {
    service: 'DC24H.EU Direct Connect',
    online: true,
    environment: config.nodeEnv,
    nodeVersion: process.version,
    uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    memoryRssMb: Math.round((memUsage.rss / (1024 * 1024)) * 10) / 10,
    database: {
      status: 'connected',
      latencyMs: dbPing.latencyMs,
      version: dbPing.version,
    },
    endpoints: {
      adcs: 'adcs://hub.dc24h.eu:2780',
      nmdc: 'dchub://hub.dc24h.eu:411',
    },
    metrics: {
      threads: Number(threadRows[0]?.count ?? 0),
      replies: Number(replyRows[0]?.count ?? 0),
      downloads: Number(dlRows[0]?.total ?? 0),
      liveViewers: Math.max(1, activeSseClients),
    },
    timestamp: new Date().toISOString(),
  }
}

healthRouter.get('/health', async (_req, res) => {
  try {
    const dbPing = await pingDatabase()
    const memUsage = process.memoryUsage()
    res.status(200).json({
      status: 'ok',
      service: 'dc24h-www-backend',
      environment: config.nodeEnv,
      nodeVersion: process.version,
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
      memoryRssMb: Math.round((memUsage.rss / (1024 * 1024)) * 10) / 10,
      database: {
        status: 'connected',
        latencyMs: dbPing.latencyMs,
        version: dbPing.version,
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
  const telemetry = await collectTelemetry()
  res.json(telemetry)
})

// Real-time Server-Sent Events (SSE) stream for live telemetry
healthRouter.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders()

  activeSseClients += 1
  let closed = false

  const pushUpdate = async () => {
    if (closed) return
    try {
      const payload = await collectTelemetry()
      if (!closed) {
        res.write(`event: telemetry\ndata: ${JSON.stringify(payload)}\n\n`)
      }
    } catch {
      if (!closed) {
        res.write(`event: ping\ndata: ${JSON.stringify({ timestamp: new Date().toISOString() })}\n\n`)
      }
    }
  }

  void pushUpdate()
  const interval = setInterval(() => {
    void pushUpdate()
  }, 5000)

  req.on('close', () => {
    if (closed) return
    closed = true
    activeSseClients = Math.max(0, activeSseClients - 1)
    clearInterval(interval)
    res.end()
  })
})
