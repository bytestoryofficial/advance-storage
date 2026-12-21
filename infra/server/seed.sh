#!/usr/bin/env bash
# Fills a stack's catalog: cases and items from the seed files, then icons and models from the pack.
# Run after the first deploy, and again whenever the dumps or the pack change.
#
#   seed.sh <dev|prod>
set -euo pipefail

ROOT=/srv/advance-storage
STACK="${1:-}"

if [[ ! "$STACK" =~ ^(dev|prod)$ ]]; then
  echo "Usage: seed.sh <dev|prod>" >&2
  exit 1
fi

TAG="$(cat "$ROOT/$STACK.tag")"

compose() {
  IMAGE_TAG="$TAG" docker compose \
    -p "as-$STACK" \
    --env-file "$ROOT/$STACK.env" \
    -f "$ROOT/infra/compose.app.yaml" \
    "$@"
}

echo "Seeding the catalog of $STACK"
compose run --rm migrate prisma db seed

echo "Importing the pack's icons and models"
compose run --rm --no-deps api node --import tsx src/scripts/import-assets.ts /data/pack/manifest.json

# Cached catalog pages would still show the old names for a few minutes
echo "Clearing the catalog cache"
compose exec -T redis sh -c 'redis-cli -a "$REDIS_PASSWORD" --no-auth-warning --scan --pattern "catalog:*" | xargs -r redis-cli -a "$REDIS_PASSWORD" --no-auth-warning del >/dev/null'

echo "Done"
