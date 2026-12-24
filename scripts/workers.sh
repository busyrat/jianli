#!/usr/bin/env bash
set -euo pipefail
case "${1:-}" in
  check) flags=(--dry-run) ;;
  deploy)
    : "${CLOUDFLARE_ACCOUNT_ID:?Missing Cloudflare account ID}"
    : "${CLOUDFLARE_API_TOKEN:?Missing Cloudflare API token}"
    flags=(--keep-vars)
    ;;
  *) echo "Usage: bash scripts/workers.sh check|deploy" >&2; exit 2 ;;
esac
test -s out/index.html
for config in cloud/{preview,s,users,admin}.jsonc wrangler.jsonc cloud/www.jsonc; do
  echo "Processing $config"
  wrangler deploy --config "$config" "${flags[@]}"
done
