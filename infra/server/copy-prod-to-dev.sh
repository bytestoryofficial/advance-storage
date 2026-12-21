#!/usr/bin/env bash
# Replaces dev's database with a copy of prod, then removes what must not work on dev:
# every session (no prod login carries over) and every unused invite.
set -euo pipefail

ROOT=/srv/advance-storage

value() { grep -m1 "^$2=" "$ROOT/$1.env" | cut -d= -f2- | tr -d '"'; }

stack() {
  local name="$1"
  shift
  IMAGE_TAG="$(cat "$ROOT/$name.tag")" docker compose \
    -p "as-$name" \
    --env-file "$ROOT/$name.env" \
    -f "$ROOT/infra/compose.app.yaml" \
    "$@"
}

read -r -p "Replace ALL dev data with a copy of prod? Type 'copy' to continue: " answer
[[ "$answer" == "copy" ]] || { echo "Cancelled"; exit 1; }

# Dev's app stops, so nothing holds the tables while they're replaced
stack dev stop api web

echo "Copying prod into dev"
stack prod exec -T postgres pg_dump -U "$(value prod POSTGRES_USER)" -d "$(value prod POSTGRES_DB)" -Fc |
  stack dev exec -T postgres pg_restore -U "$(value dev POSTGRES_USER)" -d "$(value dev POSTGRES_DB)" \
    --clean --if-exists --no-owner --no-privileges

echo "Removing sessions and unused invites"
stack dev exec -T postgres psql -U "$(value dev POSTGRES_USER)" -d "$(value dev POSTGRES_DB)" \
  -v ON_ERROR_STOP=1 -c 'TRUNCATE session; DELETE FROM invite WHERE used_by_id IS NULL;'

# The cache still holds dev's old data
stack dev exec -T redis sh -c 'redis-cli -a "$REDIS_PASSWORD" --no-auth-warning FLUSHALL >/dev/null'

stack dev start api web
echo "Dev now holds a copy of prod"
