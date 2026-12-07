import { createApp } from './app.js'
import { config } from './config.js'
import { closeDatabase, initDatabase } from './db.js'

async function bootstrap() {
  await initDatabase()

  const app = createApp()
  const server = app.listen(config.port, config.host, () => {
    console.log(
      `[dc24h-backend] Production server listening on http://${config.host}:${config.port} (NODE_ENV=${config.nodeEnv})`
    )
    console.log(`[dc24h-backend] Serving frontend static files from ${config.frontendDistDir}`)
  })

  const shutdown = async (signal: string) => {
    console.log(`[dc24h-backend] Received ${signal}, shutting down gracefully...`)
    server.close(async () => {
      await closeDatabase()
      process.exit(0)
    })
    setTimeout(async () => {
      await closeDatabase()
      process.exit(1)
    }, 5000).unref()
  }

  process.on('SIGTERM', () => void shutdown('SIGTERM'))
  process.on('SIGINT', () => void shutdown('SIGINT'))
}

bootstrap().catch((error) => {
  console.error('[dc24h-backend] Fatal startup error:', error)
  process.exit(1)
})
