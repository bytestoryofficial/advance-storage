#!/usr/bin/env bash
# Dumps the prod database into /srv/advance-storage/backups and keeps the last 14 days,
# then sends an encrypted copy to Backblaze B2 with restic.
# Runs every night from advance-backup.timer; can also be run by hand before risky changes.
set -euo pipefail

ROOT=/srv/advance-storage
DIR="$ROOT/backups"
KEEP_DAYS=14

cd "$ROOT"

value() { grep -m1 "^$1=" "$ROOT/prod.env" | cut -d= -f2- | tr -d '"'; }

mkdir -p "$DIR"
file="$DIR/prod-$(date -u +%Y%m%d-%H%M%S).dump"

# Custom format (-Fc): compressed, and pg_restore can restore single tables from it.
# Written under a temporary name, so a failed dump never looks like a good one
docker compose -p as-prod --env-file "$ROOT/prod.env" -f "$ROOT/infra/compose.app.yaml" \
  exec -T postgres pg_dump -U "$(value POSTGRES_USER)" -d "$(value POSTGRES_DB)" -Fc >"$file.partial" </dev/null


mv "$file.partial" "$file"
chmod 600 "$file"

find "$DIR" -name 'prod-*.dump' -mtime "+$KEEP_DAYS" -delete

echo "Backup: $file ($(du -h "$file" | cut -f1))"

# ====== OFF-SERVER COPY ======

# Encrypted here before upload: B2 only ever sees restic's encrypted chunks.
# prod.env goes too: a restored dump needs the stack's passwords to run
offsite() {
  docker run --rm \
    --env-file "$ROOT/restic.env" \
    -v "$DIR:/data/backups:ro" \
    -v "$ROOT/prod.env:/data/prod.env:ro" \
    -v advance-restic-cache:/root/.cache/restic \
    restic/restic:0.19.1 "$@"
}

offsite backup --host advance-storage --tag nightly --quiet /data

# Keep 14 daily, 8 weekly and 12 monthly snapshots; prune removes data no snapshot uses
offsite forget --host advance-storage --keep-daily 14 --keep-weekly 8 --keep-monthly 12 --prune --quiet

echo "Off-server copy: done"
