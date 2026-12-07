import mysql from 'mysql2/promise'
import type { Pool, RowDataPacket } from 'mysql2/promise'
import { config } from './config.js'

export type ForumCategory = 'announcements' | 'support' | 'clients' | 'general'

export interface ForumThreadRow extends RowDataPacket {
  id: number
  category: ForumCategory
  pinned: number
  title: string
  body: string
  author: string
  role: string
  replies_count: number
  views: number
  likes_count: number
  created_at: Date
  updated_at: Date
}

export interface ForumReplyRow extends RowDataPacket {
  id: number
  thread_id: number
  author: string
  body: string
  created_at: Date
}

export interface DownloadStatRow extends RowDataPacket {
  client_id: string
  clicks: number
  updated_at: Date
}

let poolInstance: Pool | null = null

export function getPool(): Pool {
  if (!poolInstance) {
    poolInstance = mysql.createPool({
      host: config.db.host,
      port: config.db.port,
      database: config.db.database,
      user: config.db.user,
      password: config.db.password,
      waitForConnections: true,
      connectionLimit: config.db.connectionLimit,
      queueLimit: 0,
      charset: 'utf8mb4',
      timezone: 'Z',
    })
  }
  return poolInstance
}

const SEED_THREADS: Array<{
  category: ForumCategory
  pinned: number
  title: string
  body: string
  author: string
  role: string
  views: number
  likes: number
}> = [
  {
    category: 'announcements',
    pinned: 1,
    title: 'Welcome to the new DC24H.EU Direct Connect portal!',
    body: 'Welcome to the newly modernized DC24H.EU Direct Connect web platform powered by React 19, TypeScript, Vite, Express 5, and MariaDB!\n\nConnect via ADCS TLS 1.3 at adcs://hub.dc24h.eu:2780 or classic NMDC at dchub://hub.dc24h.eu:411.\n\nYou can now browse threads, post replies live, generate client favorite configs in Download, and monitor real-time API & database telemetry directly on the home dashboard.',
    author: 'Admin',
    role: 'Hub Operator',
    views: 428,
    likes: 19,
  },
  {
    category: 'clients',
    pinned: 1,
    title: 'Guide: Enabling TLS 1.3 & Active Mode in AirDC++ and DC++',
    body: 'For the best search and transfer performance on DC24H.EU, enable TLS encryption in your client settings and forward your TCP, UDP, and TLS ports on your router (or enable UPnP / NAT-PMP).\n\n1. Open Settings → Connectivity → Manual configuration.\n2. Forward a dedicated TCP/UDP/TLS port pair (for example 24100/24101).\n3. Under Security & Certificates, enable "Use TLS when remote client supports it".\n4. Connect to adcs://hub.dc24h.eu:2780 and test search.',
    author: 'NetOps_EU',
    role: 'Moderator',
    views: 912,
    likes: 31,
  },
  {
    category: 'clients',
    pinned: 0,
    title: 'Best Direct Connect clients for Linux & Docker headless setups',
    body: 'Comparing AirDC++ Web Client, EiskaltDC++, and ncdc for 24/7 home servers and Linux seedboxes. AirDC++ Web provides a great browser UI over TLS with minimal RAM footprint and built-in Docker images.',
    author: 'Krzysztof_PL',
    role: 'Member',
    views: 534,
    likes: 14,
  },
  {
    category: 'support',
    pinned: 0,
    title: 'Troubleshooting: Connected in Passive Mode behind CGNAT',
    body: 'If your ISP uses CGNAT on IPv4, check whether native IPv6 is enabled on your connection or configure a VPN with port forwarding so you can reach both active and passive peers without drops.',
    author: 'FiberNode',
    role: 'Member',
    views: 305,
    likes: 9,
  },
  {
    category: 'general',
    pinned: 0,
    title: 'Optimizing TTH file hashing performance on NVMe and NAS arrays',
    body: 'Share your recommended hashing buffer sizes and refresh intervals when indexing large multi-terabyte collections without saturating NAS disk I/O.',
    author: 'ArchiveMaster',
    role: 'VIP',
    views: 219,
    likes: 7,
  },
]

const SEED_DOWNLOAD_IDS = [
  'airdcpp',
  'dcpp',
  'eiskaltdcpp',
  'apexdc',
  'dc24h.eu-high-starter',
  'dc24h.eu-www',
]

export async function initDatabase(): Promise<void> {
  const pool = getPool()

  await pool.query(`
    CREATE TABLE IF NOT EXISTS forum_threads (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      category ENUM('announcements', 'support', 'clients', 'general') NOT NULL,
      pinned TINYINT(1) NOT NULL DEFAULT 0,
      title VARCHAR(160) NOT NULL,
      body TEXT NOT NULL,
      author VARCHAR(64) NOT NULL,
      role VARCHAR(32) NOT NULL DEFAULT 'Member',
      replies_count INT UNSIGNED NOT NULL DEFAULT 0,
      views INT UNSIGNED NOT NULL DEFAULT 1,
      likes_count INT UNSIGNED NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_forum_threads_order (pinned, updated_at, id),
      INDEX idx_forum_threads_category (category)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `)

  // Safe additive migration for existing tables created before likes_count
  const [likesCol] = await pool.query<Array<RowDataPacket & { Field: string }>>(
    "SHOW COLUMNS FROM forum_threads LIKE 'likes_count'"
  )
  if (likesCol.length === 0) {
    await pool.query(
      'ALTER TABLE forum_threads ADD COLUMN likes_count INT UNSIGNED NOT NULL DEFAULT 0 AFTER views'
    )
    await pool.query('UPDATE forum_threads SET likes_count = GREATEST(3, FLOOR(views / 30)) WHERE likes_count = 0')
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS forum_replies (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      thread_id INT UNSIGNED NOT NULL,
      author VARCHAR(64) NOT NULL,
      body TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_forum_replies_thread (thread_id, id),
      CONSTRAINT fk_forum_replies_thread
        FOREIGN KEY (thread_id) REFERENCES forum_threads (id)
        ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL,
      topic VARCHAR(32) NOT NULL DEFAULT 'general',
      message TEXT NOT NULL,
      language VARCHAR(10) NOT NULL DEFAULT 'en-US',
      client_ip VARCHAR(64) NOT NULL DEFAULT '',
      user_agent VARCHAR(255) NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_contact_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS download_stats (
      client_id VARCHAR(64) NOT NULL,
      clicks INT UNSIGNED NOT NULL DEFAULT 0,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (client_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `)

  const [countRows] = await pool.query<Array<RowDataPacket & { total: number }>>(
    'SELECT COUNT(*) AS total FROM forum_threads'
  )
  const total = countRows[0]?.total ?? 0

  if (total === 0) {
    for (const thread of SEED_THREADS) {
      await pool.execute(
        `INSERT INTO forum_threads (category, pinned, title, body, author, role, views, likes_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          thread.category,
          thread.pinned,
          thread.title,
          thread.body,
          thread.author,
          thread.role,
          thread.views,
          thread.likes,
        ]
      )
    }
  }

  // Seed initial starter replies on the first thread if no replies exist yet
  const [replyCountRows] = await pool.query<Array<RowDataPacket & { total: number }>>(
    'SELECT COUNT(*) AS total FROM forum_replies'
  )
  if ((replyCountRows[0]?.total ?? 0) === 0) {
    const [firstThreadRows] = await pool.query<Array<RowDataPacket & { id: number }>>(
      'SELECT id FROM forum_threads ORDER BY id ASC LIMIT 1'
    )
    const firstId = firstThreadRows[0]?.id
    if (firstId) {
      await pool.execute(
        'INSERT INTO forum_replies (thread_id, author, body) VALUES (?, ?, ?), (?, ?, ?)',
        [
          firstId,
          'NetOps_EU',
          'Both IPv4 and native IPv6 are active over HTTPS, and ADCS TLS 1.3 transfers are running smoothly across EU peers.',
          firstId,
          'Krzysztof_PL',
          'Świetna robota! Nowy portal ładuje się błyskawicznie, a tryb jasny/ciemny i konfigurator Favorites.xml bardzo ułatwiają start.',
        ]
      )
      await pool.execute(
        'UPDATE forum_threads SET replies_count = (SELECT COUNT(*) FROM forum_replies WHERE thread_id = ?) WHERE id = ?',
        [firstId, firstId]
      )
    }
  }

  // Seed initial download stat rows if missing
  for (const clientId of SEED_DOWNLOAD_IDS) {
    await pool.execute(
      'INSERT IGNORE INTO download_stats (client_id, clicks) VALUES (?, 0)',
      [clientId]
    )
  }
}

export async function pingDatabase(): Promise<{ latencyMs: number; version: string }> {
  const start = performance.now()
  const [rows] = await getPool().query<Array<RowDataPacket & { version: string }>>(
    'SELECT VERSION() AS version'
  )
  const latencyMs = Math.round((performance.now() - start) * 100) / 100
  return {
    latencyMs,
    version: rows[0]?.version || 'MariaDB',
  }
}

export async function closeDatabase(): Promise<void> {
  if (poolInstance) {
    await poolInstance.end()
    poolInstance = null
  }
}
