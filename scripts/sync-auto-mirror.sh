#!/usr/bin/env bash
# Sync site code from this project folder into the launchd auto-update mirror (outside ~/Desktop).
set -euo pipefail
PROJ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MIRROR="$HOME/.local/share/oppertunity-auto/project"
mkdir -p "$MIRROR"
cd "$PROJ"
tar --exclude='./node_modules' --exclude='./.next' --exclude='./out' --exclude='./.git' --exclude='./logs' -cf - . | tar -xf - -C "$MIRROR"

# Always refresh node_modules in the mirror so newly installed packages (e.g. posthog-js)
# never cause "Module not found" in scheduled builds. APFS clone copy is near-instant and offline.
TMP_MODULES="$MIRROR/node_modules.sync-tmp"
rm -rf "$TMP_MODULES"
if cp -Rc "$PROJ/node_modules" "$TMP_MODULES" 2>/dev/null || cp -R "$PROJ/node_modules" "$TMP_MODULES"; then
  rm -rf "$MIRROR/node_modules"
  mv "$TMP_MODULES" "$MIRROR/node_modules"
else
  rm -rf "$TMP_MODULES"
  echo "Warning: node_modules clone failed; running npm ci in mirror" >&2
  (cd "$MIRROR" && npm ci --no-audit --no-fund)
fi

echo "Mirror synced: $MIRROR"
