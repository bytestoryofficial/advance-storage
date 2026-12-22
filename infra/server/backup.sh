#!/usr/bin/env bash
# Dumps the prod database into /srv/advance-storage/backups and keeps the last 14 days.
# Runs every night from advance-backup.timer; can also be run by hand before risky changes.
set -euo pipefail

ROOT=/srv/advance-storage
DIR="$ROOT/backups"
KEEP_DAYS=14

value() { grep -m1 "^$1=" "$ROOT/prod.env" | cut -d= -f2- | tr -d '"'; }

mkdir -p "$DIR"
file="$DIR/prod-$(date -u +%Y%m%d-%H%M%S).dump"

# Custom format (-Fc): compressed, and pg_restore can restore single tables from it.
# Written under a temporary name, so a failed dump never looks like a good one
docker compose -p as-prod --env-file "$ROOT/prod.env" -f "$ROOT/infra/compose.app.yaml" \
  exec -T postgres pg_dump -U "$(value POSTGRES_USER)" -d "$(value POSTGRES_DB)" -Fc >"$file.partial"

mv "$file.partial" "$file"
chmod 600 "$file"

find "$DIR" -name 'prod-*.dump' -mtime "+$KEEP_DAYS" -delete

echo "Backup: $file ($(du -h "$file" | cut -f1))"
