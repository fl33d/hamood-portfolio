#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 22.12 or newer is required." >&2
  exit 1
fi

node -e 'const [major, minor] = process.versions.node.split(".").map(Number); if (major < 22 || (major === 22 && minor < 12)) { console.error(`Found Node.js ${process.versions.node}; need 22.12 or newer.`); process.exit(1); }'

if [ ! -x node_modules/.bin/tsc ] && ! command -v tsc >/dev/null 2>&1; then
  echo "TypeScript compiler not found; installing the project's pinned development dependency."
  npm install --no-audit --no-fund
fi

npm run check
npm run build
printf '\nStarting local portfolio at http://127.0.0.1:%s\n' "${PORT:-5173}"
exec node server.mjs
