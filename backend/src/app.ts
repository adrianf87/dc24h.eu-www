import compression from 'compression'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { config } from './config.js'
import { contactRouter } from './routes/contact.js'
import { downloadsRouter } from './routes/downloads.js'
import { forumRouter } from './routes/forum.js'
import { healthRouter } from './routes/health.js'
import { projectsRouter } from './routes/projects.js'
import { seoRouter } from './routes/seo.js'

const SENSITIVE_PATH_PATTERN =
  /(?:^|\/)(?:\.(?!well-known(?:\/|$))|package(?:-lock)?\.json$|tsconfig(?:\.[^/]+)?\.json$|ecosystem\.config\.|deploy\.sh$|eslint\.config\.|vite\.config\.|(?:src|backend|node_modules)(?:\/|$))/i

const MISSING_ASSET_EXTENSION =
  /\.(?:js|mjs|cjs|css|map|png|jpe?g|gif|webp|svg|ico|woff2?|ttf|eot|json|xml|txt|zip|gz)$/i

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)
  app.disable('x-powered-by')

  // Request correlation ID for observability
  app.use((req, res, next) => {
    const reqId = req.get('x-request-id') || crypto.randomUUID()
    res.setHeader('X-Request-Id', reqId)
    next()
  })

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'self'"],
          upgradeInsecureRequests: null,
        },
      },
      crossOriginEmbedderPolicy: false,
      hsts: false,
    })
  )

  // Skip gzip buffering for Server-Sent Events (/api/events) and pre-compressed archives
  app.use(
    compression({
      filter(req, res) {
        if (req.path === '/api/events' || req.path.endsWith('/download')) {
          return false
        }
        return compression.filter(req, res)
      },
    })
  )

  // Block public access to dotfiles (except /.well-known), source dirs, and config files
  app.use((req, res, next) => {
    if (SENSITIVE_PATH_PATTERN.test(req.path)) {
      res.status(403).type('text/plain').send('Forbidden')
      return
    }
    next()
  })

  const allowedOrigins = new Set(config.corsOrigins)
  app.use(
    '/api',
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true)
          return
        }
        if (allowedOrigins.has(origin)) {
          callback(null, true)
          return
        }
        if (config.isDev && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
          callback(null, true)
          return
        }
        callback(null, false)
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
    })
  )

  app.use('/api', express.json({ limit: '64kb' }))

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 180,
    skip: (req) => req.path === '/events',
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please slow down.' },
  })

  app.use('/api', apiLimiter)
  app.use('/api', healthRouter)
  app.use('/api/forum', forumRouter)
  app.use('/api/downloads', downloadsRouter)
  app.use('/api/projects', projectsRouter)
  app.use('/api/contact', contactRouter)

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' })
  })

  // Dynamic SEO endpoints (robots.txt, sitemap.xml)
  app.use(seoRouter)

  // Serve built React + Vite static assets from ../frontend/dist
  const distDir = config.frontendDistDir
  const indexHtmlPath = path.join(distDir, 'index.html')

  app.use(
    express.static(distDir, {
      dotfiles: 'deny',
      index: false,
      etag: true,
      maxAge: '1y',
      immutable: true,
      setHeaders(res, filePath) {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
        }
      },
    })
  )

  // SPA fallback for React Router routes (e.g., /project, /forum, /forum/1, /download, /contact)
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.status(404).json({ error: 'Not found' })
      return
    }

    if (req.path.startsWith('/assets/') || MISSING_ASSET_EXTENSION.test(req.path)) {
      res.status(404).type('text/plain').send('Not Found')
      return
    }

    if (!fs.existsSync(indexHtmlPath)) {
      res
        .status(503)
        .type('text/plain')
        .send('Frontend build not found. Run npm run build in ../frontend.')
      return
    }

    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    res.sendFile(indexHtmlPath, (err) => {
      if (err) next(err)
    })
  })

  app.use(
    (
      err: Error,
      req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      if (err instanceof SyntaxError && 'body' in err) {
        res.status(400).json({ error: 'Invalid JSON payload' })
        return
      }
      console.error('[dc24h-backend] Unhandled error:', err)
      if (req.path.startsWith('/api')) {
        res.status(500).json({ error: 'Internal server error' })
        return
      }
      res.status(500).type('text/plain').send('Internal Server Error')
    }
  )

  return app
}
