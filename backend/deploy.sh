#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="/var/www/html/dc24h.eu"
FRONTEND_DIR="${APP_ROOT}/frontend"
BACKEND_DIR="${APP_ROOT}/backend"
SERVICE_USER="dc24h-www"
PM2_HOME_DIR="/var/lib/dc24h-www/.pm2"
APP_NAME="dc24h-www"
HEALTH_URL="http://127.0.0.1:3000/api/health"

echo "==> [1/6] Building frontend (${FRONTEND_DIR})..."
cd "${FRONTEND_DIR}"
npm ci --no-audit --no-fund
npm run lint
npm run build

echo "==> [2/6] Building backend (${BACKEND_DIR})..."
cd "${BACKEND_DIR}"
npm ci --no-audit --no-fund
npm run lint
npm run build

echo "==> [3/6] Syncing project repositories & enforcing secure permissions..."
if [[ -x "${BACKEND_DIR}/scripts/sync-projects.sh" ]]; then
  "${BACKEND_DIR}/scripts/sync-projects.sh"
fi
mkdir -p "${BACKEND_DIR}/logs" "${PM2_HOME_DIR}"
chown -R "${SERVICE_USER}:${SERVICE_USER}" "${BACKEND_DIR}/logs" "/var/lib/dc24h-www"
chmod 750 "${BACKEND_DIR}/logs" "/var/lib/dc24h-www"

if [[ -f "${BACKEND_DIR}/.env" ]]; then
  chown "${SERVICE_USER}:${SERVICE_USER}" "${BACKEND_DIR}/.env"
  chmod 600 "${BACKEND_DIR}/.env"
else
  echo "ERROR: Missing ${BACKEND_DIR}/.env" >&2
  exit 1
fi

echo "==> [4/6] Reloading PM2 process '${APP_NAME}' as non-root user '${SERVICE_USER}'..."
run_pm2() {
  sudo -u "${SERVICE_USER}" -H env PM2_HOME="${PM2_HOME_DIR}" PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" pm2 "$@"
}

if run_pm2 describe "${APP_NAME}" >/dev/null 2>&1; then
  run_pm2 reload "${BACKEND_DIR}/ecosystem.config.cjs" --update-env
else
  run_pm2 start "${BACKEND_DIR}/ecosystem.config.cjs"
fi

echo "==> [5/6] Saving PM2 process list..."
run_pm2 save

echo "==> [6/6] Verifying local health endpoint (${HEALTH_URL})..."
for i in $(seq 1 15); do
  if curl -fsS "${HEALTH_URL}" >/dev/null 2>&1; then
    echo "Deployment successful! Healthcheck response:"
    curl -fsS "${HEALTH_URL}"
    echo ""
    exit 0
  fi
  sleep 1
done

echo "ERROR: Healthcheck failed after 15 seconds." >&2
run_pm2 logs "${APP_NAME}" --lines 30 --nostream || true
exit 1
