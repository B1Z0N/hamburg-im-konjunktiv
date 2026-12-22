#!/usr/bin/env bash
set -euo pipefail

# Build and sync Hamburg im Konjunktiv to the VPS sibling directory
# mounted at https://fedur.co/hamburg/ (isolated from fedur.co's rsync --delete).
TARGET_HOST="${HAMBURG_DEPLOY_HOST:-hermes@91.99.154.62}"
TARGET_DIR="${HAMBURG_DEPLOY_DIR:-/home/hermes/.local/nginx/html/hamburg}"

npm test
npm run build
rsync -avz --delete dist/ "${TARGET_HOST}:${TARGET_DIR}/"
echo "Synced dist/ to ${TARGET_HOST}:${TARGET_DIR}/"
