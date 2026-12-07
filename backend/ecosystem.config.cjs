module.exports = {
  apps: [
    {
      name: 'dc24h-www',
      cwd: '/var/www/html/dc24h.eu/backend',
      script: 'dist/index.js',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '384M',
      min_uptime: '10s',
      max_restarts: 10,
      kill_timeout: 5000,
      env: {
        NODE_ENV: 'production',
      },
      out_file: '/var/www/html/dc24h.eu/backend/logs/pm2-out.log',
      error_file: '/var/www/html/dc24h.eu/backend/logs/pm2-error.log',
      merge_logs: true,
      time: true,
    },
  ],
}
