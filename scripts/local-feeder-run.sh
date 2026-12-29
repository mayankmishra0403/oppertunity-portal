#!/usr/bin/env bash
# Local enrichment feeder (runs on macOS LaunchAgent via mirror outside ~/Desktop).
# Runs every 30 minutes while the Mac is ON/awake:
#   1. Fetches all official sources from residential Indian IP (incl. PIB EN/HI & SBI results).
#   2. Pushes enriched updates.json to GitHub main.
#   3. Triggers GitHub Actions workflow_dispatch to build & deploy to Cloudflare.
# Cloudflare deploys are owned by GitHub Actions (24/7, works when Mac is OFF too).
set -uo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export PATH="$HOME/.local/bin:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
cd "$PROJECT_DIR"

LOCK_DIR="/tmp/oppertunity-feeder.lock"
if ! mkdir "$LOCK_DIR" 2>/dev/null; then
  if find "$LOCK_DIR" -mmin +25 -prune 2>/dev/null | grep -q .; then
    rmdir "$LOCK_DIR" 2>/dev/null || true
    mkdir "$LOCK_DIR" 2>/dev/null || { echo "[$(date)] Another feeder run is active — skipping."; exit 0; }
  else
    echo "[$(date)] Another feeder run is active — skipping."
    exit 0
  fi
fi
trap 'rmdir "$LOCK_DIR" 2>/dev/null || true' EXIT

# Allow optional .env.local overrides (e.g. AdSense slot ID for local test builds)
if [ -f "$PROJECT_DIR/.env.local" ]; then
  set -a; . "$PROJECT_DIR/.env.local"; set +a
fi

echo "=== [$(date -u +'%Y-%m-%d %H:%M:%S UTC')] Local enrichment feeder started ==="

# Start from cloud's latest updates.json so feed-preservation merges on newest data, never stale.
mkdir -p src/data
curl -fsSL --max-time 15 "https://raw.githubusercontent.com/mayankmishra0403/oppertunity-portal/main/src/data/updates.json" -o src/data/updates.json.tmp \
  && mv src/data/updates.json.tmp src/data/updates.json \
  || rm -f src/data/updates.json.tmp

npm run ingest
node scripts/local-enrich-push.mjs
echo "=== [$(date -u +'%Y-%m-%d %H:%M:%S UTC')] Local enrichment feeder finished ==="
