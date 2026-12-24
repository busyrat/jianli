#!/usr/bin/env bash
set -euo pipefail
mkdir -p tmp
node tests/access.mjs
PORT=4178 node server.mjs &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
curl -fsS --retry 6 --retry-connrefused --retry-delay 1 http://127.0.0.1:4178/ >/dev/null
kill -0 "$server"
node tests/share.mjs
node tests/vault.mjs
node tests/mobile.mjs
node tests/gallery.mjs
