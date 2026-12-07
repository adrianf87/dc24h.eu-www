import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const backendRoot = path.resolve(__dirname, '..')

const defaultOrigins = [
  'http://dc24h.eu',
  'https://dc24h.eu',
  'http://www.dc24h.eu',
  'https://www.dc24h.eu',
]

function parseOrigins(raw: string | undefined): string[] {
  if (!raw || !raw.trim()) return defaultOrigins
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}

export const config = {
  nodeEnv: process.env.NODE_ENV || 'production',
  isDev: (process.env.NODE_ENV || 'production') !== 'production',
  host: process.env.HOST || '127.0.0.1',
  port: Number.parseInt(process.env.PORT || '3000', 10) || 3000,
  frontendDistDir: path.resolve(
    backendRoot,
    process.env.FRONTEND_DIST_DIR || '../frontend/dist'
  ),
  projectsDir: path.resolve(
    backendRoot,
    process.env.PROJECTS_DIR || 'repositories'
  ),
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number.parseInt(process.env.DB_PORT || '3306', 10) || 3306,
    database: process.env.DB_NAME || 'dc24heu-www_db',
    user: process.env.DB_USER || 'dc24heu-www_user',
    password: process.env.DB_PASSWORD || '',
    connectionLimit: Number.parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10) || 10,
  },
} as const
