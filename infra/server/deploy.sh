#!/usr/bin/env bash
# Deploys one stack to the images of one commit: pull, migrate, restart, wait until healthy.
#
#   deploy.sh <dev|prod> sha-<commit>
#
# From CI, a GitHub token arrives on stdin and fresh images are pulled.
# By hand (a rollback), stdin is the terminal and the images already on the server are used.
set -euo pipefail

ROOT=/srv/advance-storage
STACK="${1:-}"
TAG="${2:-}"

if [[ ! "$STACK" =~ ^(dev|prod)$ || ! "$TAG" =~ ^sha-[0-9a-f]{7,40}$ ]]; then
  echo "Usage: deploy.sh <dev|prod> sha-<commit>" >&2
  exit 1
fi

# The shell's IMAGE_TAG wins over the env file's, so one env file serves every release
compose() {
  IMAGE_TAG="$TAG" docker compose \
    -p "as-$STACK" \
    --env-file "$ROOT/$STACK.env" \
    -f "$ROOT/infra/compose.app.yaml" \
    "$@"
}

# ====== PULL ======

if [[ ! -t 0 ]]; then
  token="$(cat)"

  if [[ -n "$token" ]]; then
    printf '%s' "$token" | docker login ghcr.io -u github-actions --password-stdin >/dev/null
    trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT

    echo "Pulling $TAG"
    compose --profile tools pull --quiet
  fi
fi

# ====== MIGRATE ======

# Before the new code starts: new code may need the new columns
echo "Migrating $STACK"
compose run --rm migrate

# ====== START ======

echo "Starting $STACK"
compose up -d --remove-orphans --wait --wait-timeout 180

echo "$TAG" >"$ROOT/$STACK.tag"

# Unused images older than a week go; recent ones stay for a quick rollback
docker image prune -af --filter "until=168h" >/dev/null

echo "Deployed $STACK at $TAG"
