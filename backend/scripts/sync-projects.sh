#!/usr/bin/env bash
set -euo pipefail

BACKEND_DIR="/var/www/html/dc24h.eu/backend"
REPOS_DIR="${BACKEND_DIR}/repositories"
SERVICE_USER="dc24h-www"

mkdir -p "${REPOS_DIR}"

sync_repo() {
  local slug="$1"
  local url="$2"
  local target="${REPOS_DIR}/${slug}"

  if [[ -d "${target}/.git" ]]; then
    echo "==> Updating repository ${slug}..."
    git -c safe.directory="${target}" -C "${target}" fetch --depth 1 origin main
    git -c safe.directory="${target}" -C "${target}" reset --hard origin/main
  else
    echo "==> Cloning repository ${slug} from ${url}..."
    rm -rf "${target}"
    git clone --depth 1 "${url}" "${target}"
  fi
}

sync_repo "dc24h.eu-high-starter" "https://github.com/adrianf87/dc24h.eu-high-starter.git"
sync_repo "dc24h.eu-www" "https://github.com/adrianf87/dc24h.eu-www.git"

if id "${SERVICE_USER}" >/dev/null 2>&1; then
  chown -R "${SERVICE_USER}:${SERVICE_USER}" "${REPOS_DIR}"
fi
chmod -R u=rwX,g=rX,o= "${REPOS_DIR}"

echo "==> Project repositories synchronized in ${REPOS_DIR}."
