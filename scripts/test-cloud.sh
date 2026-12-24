#!/usr/bin/env bash
set -euo pipefail
mkdir -p tmp
node tests/access.mjs
PORT=4178 node server.mjs &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for attempt in {1..60}; do
  kill -0 "$server"
  if curl -fs http://127.0.0.1:4178/ >/dev/null; then break; fi
  if [[ $attempt == 60 ]]; then echo "Test server did not start" >&2; exit 1; fi
  sleep 0.1
done
kill -0 "$server"
node tests/share.mjs
node tests/vault.mjs
node tests/mobile.mjs
node tests/gallery.mjs
node tests/version-preview.mjs
