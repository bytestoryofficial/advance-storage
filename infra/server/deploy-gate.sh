#!/usr/bin/env bash
# The only thing GitHub's SSH key may run (a forced command in ~deploy/.ssh/authorized_keys).
# Allows exactly "deploy <dev|prod> sha-<commit>"; anything else is refused,
# so a leaked CI key can deploy a commit but never open a shell.
set -euo pipefail

read -r action stack tag extra <<<"${SSH_ORIGINAL_COMMAND:-}"

if [[ "${action:-}" != "deploy" || -n "${extra:-}" ]]; then
  echo "Refused: only 'deploy <dev|prod> <tag>' is allowed" >&2
  exit 1
fi

if [[ ! "${stack:-}" =~ ^(dev|prod)$ || ! "${tag:-}" =~ ^sha-[0-9a-f]{7,40}$ ]]; then
  echo "Refused: bad stack or tag" >&2
  exit 1
fi

# stdin (the GitHub token for pulling images) passes through to deploy.sh
exec /srv/advance-storage/infra/server/deploy.sh "$stack" "$tag"
