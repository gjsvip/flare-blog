#!/usr/bin/env bash
#
# 生产部署。用法：
#   ./scripts/deploy-prod.sh              # 只构建 + 部署
#   ./scripts/deploy-prod.sh --migrate    # 先跑 D1 迁移，再部署
#
# 背景：仓库里的 .env 指向 preview（dujie-blog-preview / preview.dujie.cc），
# 生产必须显式覆盖 WORKER_NAME / QUEUE_NAME / DOMAIN，否则会构建出指向占位
# KV/D1 的产物，部署时报 10041。
set -euo pipefail
cd "$(dirname "$0")/.."

export PATH="/opt/node24/bin:./node_modules/.bin:$PATH"
export CLOUDFLARE_API_TOKEN="${CLOUDFLARE_API_TOKEN:-cfat_dmvBQCkJOKrf3BosDdoXo5UDEyXxtecozms59OLe9e110fa6}"

set -a
. ./.env
set +a

export WORKER_NAME=dujie-blog
export QUEUE_NAME=flare-blog-queue
export DOMAIN=blog.dujie.cc
# 图片统一存进图床的桶：博客上传的图会直接出现在控制台图床里，
# 也能用 https://media.dujie.cc/<key> 直链引用。
# .env 里仍是 preview 的桶，这里显式覆盖，避免本地开发污染生产。
export BUCKET_NAME=dujie-media
unset ROUTE

echo "→ 目标：$WORKER_NAME @ $DOMAIN（D1 $D1_DATABASE_ID / KV $KV_NAMESPACE_ID）"

if [[ "${1:-}" == "--migrate" ]]; then
  echo "→ 应用 D1 迁移"
  cf d1 migrations apply "$D1_DATABASE_ID"
fi

echo "→ 构建"
npm run build

echo "→ 部署"
cf deploy --prebuilt
