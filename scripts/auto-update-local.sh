#!/usr/bin/env bash
# Scheduled auto-update: fetch official sources -> build static site -> deploy to Cloudflare Workers.
# Safe to run via macOS launchd or manually via `npm run deploy:cf`.
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

export PATH="$HOME/.local/bin:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"

# Prevent overlapping runs (stale locks older than 20 minutes are cleared automatically)
LOCK_DIR="/tmp/oppertunity-auto-update.lock"
if ! mkdir "$LOCK_DIR" 2>/dev/null; then
  if find "$LOCK_DIR" -mmin +20 -prune 2>/dev/null | grep -q .; then
    rmdir "$LOCK_DIR" 2>/dev/null || true
    mkdir "$LOCK_DIR" 2>/dev/null || { echo "[$(date)] Another update is already running — skipping."; exit 0; }
  else
    echo "[$(date)] Another update is already running — skipping."
    exit 0
  fi
fi
trap 'rmdir "$LOCK_DIR" 2>/dev/null || true' EXIT

# Optional build-time env vars (e.g. NEXT_PUBLIC_ADSENSE_CLIENT / NEXT_PUBLIC_ADSENSE_SLOT)
if [ -f "$PROJECT_DIR/.env.local" ]; then
  set -a
  # shellcheck disable=SC1091
  . "$PROJECT_DIR/.env.local"
  set +a
fi

mkdir -p "$PROJECT_DIR/logs"
echo "=== [$(date -u +'%Y-%m-%d %H:%M:%S UTC')] Auto-update started ==="

npm run ingest
npm run build
wrangler deploy

echo "=== [$(date -u +'%Y-%m-%d %H:%M:%S UTC')] Auto-update deployed successfully ==="
