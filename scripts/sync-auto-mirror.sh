#!/usr/bin/env bash
# Sync site code from this project folder into the launchd auto-update mirror (outside ~/Desktop).
set -euo pipefail
PROJ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MIRROR="$HOME/.local/share/oppertunity-auto/project"
mkdir -p "$MIRROR"
cd "$PROJ"
tar --exclude='./node_modules' --exclude='./.next' --exclude='./out' --exclude='./.git' --exclude='./logs' -cf - . | tar -xf - -C "$MIRROR"
if [ ! -d "$MIRROR/node_modules/next" ]; then
  cp -Rc "$PROJ/node_modules" "$MIRROR/node_modules" 2>/dev/null || cp -R "$PROJ/node_modules" "$MIRROR/node_modules"
fi
echo "Mirror synced: $MIRROR"
