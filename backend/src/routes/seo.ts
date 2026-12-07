import { Router } from 'express'
import type { RowDataPacket } from 'mysql2/promise'
import { getPool } from '../db.js'
import { MANAGED_PROJECTS } from '../services/projectRepo.js'

export const seoRouter = Router()

const SITE_URL = 'https://dc24h.eu'

const STATIC_ROUTES: Array<{ path: string; priority: string; changefreq: string }> = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/project', priority: '0.8', changefreq: 'weekly' },
  { path: '/forum', priority: '0.9', changefreq: 'hourly' },
  { path: '/download', priority: '0.8', changefreq: 'weekly' },
  { path: '/contact', priority: '0.5', changefreq: 'monthly' },
]

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

seoRouter.get('/robots.txt', (_req, res) => {
  res.type('text/plain').setHeader('Cache-Control', 'public, max-age=3600')
  res.send(
    ['User-agent: *', 'Allow: /', 'Disallow: /api/', '', `Sitemap: ${SITE_URL}/sitemap.xml`, ''].join(
      '\n'
    )
  )
})

seoRouter.get('/sitemap.xml', async (_req, res) => {
  const urls: string[] = []
  const today = new Date().toISOString().slice(0, 10)

  for (const route of STATIC_ROUTES) {
    urls.push(
      `  <url><loc>${SITE_URL}${route.path}</loc><lastmod>${today}</lastmod><changefreq>${route.changefreq}</changefreq><priority>${route.priority}</priority></url>`
    )
  }

  for (const slug of Object.keys(MANAGED_PROJECTS)) {
    urls.push(
      `  <url><loc>${SITE_URL}/project/${escapeXml(slug)}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`
    )
  }

  try {
    const [rows] = await getPool().query<Array<RowDataPacket & { id: number; updated_at: Date }>>(
      'SELECT id, updated_at FROM forum_threads ORDER BY updated_at DESC LIMIT 500'
    )
    for (const row of rows) {
      const lastmod = new Date(row.updated_at).toISOString().slice(0, 10)
      urls.push(
        `  <url><loc>${SITE_URL}/forum/${row.id}</loc><lastmod>${lastmod}</lastmod><changefreq>daily</changefreq><priority>0.6</priority></url>`
      )
    }
  } catch (error) {
    console.error('[dc24h-backend] Sitemap forum query failed:', error)
  }

  res.type('application/xml').setHeader('Cache-Control', 'public, max-age=900')
  res.send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  )
})
