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
}> = [
  {
    category: 'announcements',
    pinned: 1,
    title: 'Welcome to the new DC24H.EU Direct Connect portal!',
    body: 'Welcome to the newly launched DC24H.EU Direct Connect web platform! Connect via ADCS TLS at adcs://hub.dc24h.eu:2780 or classic NMDC at dchub://hub.dc24h.eu:411. Feel free to report issues or suggest features here on the forum.',
    author: 'Admin',
    role: 'Hub Operator',
    views: 428,
  },
  {
    category: 'clients',
    pinned: 1,
    title: 'Guide: Enabling TLS 1.3 & Active Mode in AirDC++ and DC++',
    body: 'For the best search and transfer performance on DC24H.EU, enable TLS encryption in your client settings and forward your TCP, UDP, and TLS ports on your router (or enable UPnP/NAT-PMP).',
    author: 'NetOps_EU',
    role: 'Moderator',
    views: 912,
  },
  {
    category: 'clients',
    pinned: 0,
    title: 'Best Direct Connect clients for Linux & Docker headless setups',
    body: 'Comparing AirDC++ Web Client, EiskaltDC++, and ncdc for 24/7 home servers and Linux seedboxes. AirDC++ Web provides a great browser UI over TLS with minimal RAM footprint.',
    author: 'Krzysztof_PL',
    role: 'Member',
    views: 534,
  },
  {
    category: 'support',
    pinned: 0,
    title: 'Troubleshooting: Connected in Passive Mode behind CGNAT',
    body: 'If your ISP uses CGNAT on IPv4, check whether native IPv6 is enabled on your connection or configure a VPN with port forwarding so you can reach both active and passive peers.',
    author: 'FiberNode',
    role: 'Member',
    views: 305,
  },
  {
    category: 'general',
    pinned: 0,
    title: 'Optimizing TTH file hashing performance on NVMe and NAS arrays',
    body: 'Share your recommended hashing buffer sizes and refresh intervals when indexing large multi-terabyte collections without saturating NAS disk I/O.',
    author: 'ArchiveMaster',
    role: 'VIP',
    views: 219,
  },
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
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      INDEX idx_forum_threads_order (pinned, updated_at, id),
      INDEX idx_forum_threads_category (category)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `)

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

  const [countRows] = await pool.query<Array<RowDataPacket & { total: number }>>(
    'SELECT COUNT(*) AS total FROM forum_threads'
  )
  const total = countRows[0]?.total ?? 0

  if (total === 0) {
    for (const thread of SEED_THREADS) {
      await pool.execute(
        `INSERT INTO forum_threads (category, pinned, title, body, author, role, views)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          thread.category,
          thread.pinned,
          thread.title,
          thread.body,
          thread.author,
          thread.role,
          thread.views,
        ]
      )
    }
  }
}

export async function pingDatabase(): Promise<number> {
  const start = performance.now()
  await getPool().query('SELECT 1')
  return Math.round((performance.now() - start) * 100) / 100
}

export async function closeDatabase(): Promise<void> {
  if (poolInstance) {
    await poolInstance.end()
    poolInstance = null
  }
}
