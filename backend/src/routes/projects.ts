import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import { config } from '../config.js'
import { getPool } from '../db.js'
import type { DownloadStatRow } from '../db.js'
import {
  getProjectRoot,
  getProjectSummary,
  listAllProjects,
  listProjectDirectory,
  readProjectFile,
} from '../services/projectRepo.js'

export const projectsRouter = Router()

const archiveLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many archive downloads. Please wait a few minutes.' },
})

projectsRouter.get('/', async (_req, res) => {
  const projects = listAllProjects()
  res.json({ projects })
})

projectsRouter.get('/:slug', async (req, res) => {
  const slug = String(req.params.slug || '').trim()
  const summary = getProjectSummary(slug)
  if (!summary) {
    res.status(404).json({ error: 'Project not found' })
    return
  }

  let downloads = 0
  try {
    const [rows] = await getPool().query<DownloadStatRow[]>(
      'SELECT clicks FROM download_stats WHERE client_id = ?',
      [slug]
    )
    downloads = rows[0]?.clicks ?? 0
  } catch {
    // Keep default 0 on transient DB lookup failure
  }

  res.json({
    project: {
      ...summary,
      downloads,
    },
  })
})

projectsRouter.get('/:slug/tree', (req, res) => {
  const slug = String(req.params.slug || '').trim()
  const relPath = typeof req.query.path === 'string' ? req.query.path : ''
  const entries = listProjectDirectory(slug, relPath)
  if (!entries) {
    res.status(404).json({ error: 'Directory not found' })
    return
  }

  res.json({
    slug,
    path: relPath.replace(/\\/g, '/').replace(/^\/+|\/+$/g, ''),
    entries,
  })
})

projectsRouter.get('/:slug/file', (req, res) => {
  const slug = String(req.params.slug || '').trim()
  const relPath = typeof req.query.path === 'string' ? req.query.path : ''
  if (!relPath.trim()) {
    res.status(400).json({ error: 'Missing file path parameter' })
    return
  }

  const fileData = readProjectFile(slug, relPath)
  if (!fileData) {
    res.status(404).json({ error: 'File not found' })
    return
  }

  res.json({ slug, file: fileData })
})

projectsRouter.get('/:slug/download', archiveLimiter, async (req, res) => {
  const slug = String(req.params.slug || '').trim()
  const repoRoot = getProjectRoot(slug)
  if (!repoRoot || !fs.existsSync(repoRoot)) {
    res.status(404).json({ error: 'Repository archive not available' })
    return
  }

  try {
    await getPool().execute(
      `INSERT INTO download_stats (client_id, clicks) VALUES (?, 1)
       ON DUPLICATE KEY UPDATE clicks = clicks + 1`,
      [slug]
    )
  } catch (err) {
    console.error('[dc24h-backend] Failed to increment project download count:', err)
  }

  res.setHeader('Content-Type', 'application/gzip')
  res.setHeader('Content-Disposition', `attachment; filename="${slug}-main.tar.gz"`)
  res.setHeader('Cache-Control', 'no-store')

  const tar = spawn('tar', ['-czf', '-', '--exclude=.git', '-C', config.projectsDir, slug], {
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  tar.stdout.pipe(res)

  let stderrData = ''
  tar.stderr.on('data', (chunk: Buffer) => {
    stderrData += chunk.toString('utf8')
  })

  tar.on('error', (err) => {
    console.error('[dc24h-backend] Archive tar spawn error:', err)
    if (!res.headersSent) {
      res.status(500).json({ error: 'Archive generation failed' })
    } else {
      res.end()
    }
  })

  tar.on('close', (code) => {
    if (code !== 0 && stderrData) {
      console.error(`[dc24h-backend] tar exited with ${code}: ${stderrData}`)
    }
  })

  req.on('close', () => {
    if (!tar.killed) {
      tar.kill('SIGTERM')
    }
  })
})
