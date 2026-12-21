# Deploy

How advance-storage runs in production, how to set up the server once, and the day-to-day flow.

## ====== ARCHITECTURE ======

One VPS (Contabo Cloud VPS 6, Ubuntu 24.04) runs two copies of the app:

| Stack | Branch | URL                      | Access                               |
| ----- | ------ | ------------------------ | ------------------------------------ |
| prod  | `main` | `https://SERVER_IP`      | public                               |
| dev   | `dev`  | `https://SERVER_IP:8443` | basic auth first (holds prod's data) |

```
internet
  │  80 (ACME, redirect)  443 (prod)  8443 (dev)
  ▼
advance-edge-nginx            infra/edge, the only container with published ports
  ├── network advance-edge-prod ── as-prod: web, api ── backend (internal) ── postgres, redis
  └── network advance-edge-dev  ── as-dev:  web, api ── backend (internal) ── postgres, redis
```

- Each stack is the same `infra/compose.app.yaml`, started with its own project name (`as-prod`, `as-dev`) and env file.
- Postgres and Redis sit on an internal network: no published ports, no internet.
- Docker writes its own firewall rules and ignores UFW, so only Nginx publishes ports.
- TLS: a Let's Encrypt certificate for the bare IP (the "shortlived" profile, valid 6 days), renewed by Certbot on the host.
- Prod and dev share a host, and browsers keep cookies per host, not per port, so the session cookies have different names: `__Host-session` and `__Host-session-dev`.

### Release flow

1. Work on `dev`, push. CI runs the checks, then builds the images and deploys the **dev** stack.
2. Check the result on `https://SERVER_IP:8443`.
3. Merge `dev` into `main`, push. CI deploys **prod**.

Every deploy: build 3 images (`api`, `migrate`, `web`) tagged `sha-<commit>`, push them to GHCR, then SSH to the server as `deploy`, which may only run `deploy <dev|prod> sha-<commit>`. The server pulls, migrates, restarts and waits for the health checks.

### Files

| Path                                    | What                                                        |
| --------------------------------------- | ----------------------------------------------------------- |
| `apps/api/Dockerfile`                   | `runtime` (the API) and `migrate` (Prisma CLI, seed) images |
| `apps/web/Dockerfile`                   | Next.js standalone image                                    |
| `infra/compose.app.yaml`                | One stack: postgres, redis, migrate, api, web               |
| `infra/stack.env.example`               | Template for `/srv/advance-storage/{prod,dev}.env`          |
| `infra/edge/`                           | Nginx: TLS, routing, basic auth, rate limit, headers        |
| `infra/server/deploy-gate.sh`           | The only command the CI key may run                         |
| `infra/server/deploy.sh`                | Pull, migrate, start, wait                                  |
| `infra/server/seed.sh`                  | Catalog seed, asset import, cache clear                     |
| `infra/server/backup.sh` and `systemd/` | Nightly prod dump, 14 days kept                             |
| `infra/server/copy-prod-to-dev.sh`      | Prod data into dev, without sessions and unused invites     |
| `.github/workflows/deploy.yml`          | Build, push, deploy (called from `ci.yml`)                  |

## ====== ONE-TIME SETUP ======

Already done: user `maks` with keys, root and password login off, UFW (22, 80, 443, 8443), fail2ban, unattended upgrades, Docker with Compose.

Replace `SERVER_IP` with the real IP everywhere below. Commands with `$` run on your PC (PowerShell), the rest on the server (`ssh advance-storage`).

### 1. Folders and networks

```bash
sudo adduser --system --group --shell /bin/bash --home /home/deploy deploy
sudo usermod -aG docker deploy

sudo install -d -o deploy -g deploy -m 750 /srv/advance-storage
sudo install -d -o deploy -g deploy -m 750 /srv/advance-storage/backups
sudo install -d -m 755 /srv/advance-storage/edge/acme /srv/advance-storage/pack

sudo docker network create advance-edge-prod
sudo docker network create advance-edge-dev

# You can read the folder too (log in again afterwards)
sudo usermod -aG deploy maks
```

`deploy` is in the docker group, which is as strong as root. That's why its SSH key is locked to one command (step 4).

### 2. Infra files

From the repo folder on your PC:

```powershell
$ scp -r infra advance-storage:/tmp/infra
```

On the server:

```bash
# Windows doesn't keep Linux permissions, so they're set here: folders 755, files 644, scripts 755
sudo rsync -a --delete --chown=root:root --chmod=D755,F644 /tmp/infra/ /srv/advance-storage/infra/ && rm -rf /tmp/infra
sudo chmod 755 /srv/advance-storage/infra/server/*.sh
```

Repeat this step whenever anything under `infra/` changes. CI deploys images, not infra files: changing the server's setup stays a deliberate, manual step.

### 3. Env files

One per stack, from the template:

```bash
cd /srv/advance-storage
sudo cp infra/stack.env.example prod.env
sudo cp infra/stack.env.example dev.env
openssl rand -hex 32   # run 4 times: POSTGRES_PASSWORD and REDIS_PASSWORD for each file
sudo nano prod.env
sudo nano dev.env
sudo chown root:deploy prod.env dev.env && sudo chmod 640 prod.env dev.env
```

- `prod.env`: `STACK=prod`, `PUBLIC_ORIGIN=https://SERVER_IP`, `SESSION_COOKIE_NAME=__Host-session`.
- `dev.env`: `STACK=dev`, `PUBLIC_ORIGIN=https://SERVER_IP:8443`, `SESSION_COOKIE_NAME=__Host-session-dev`, smaller memory limits (see the template).
- Different passwords in each file. They never leave the server.

### 4. The deploy key

On your PC, a key only for GitHub (no passphrase, since CI can't type one):

```powershell
$ ssh-keygen -t ed25519 -C "github-deploy" -f "$HOME\.ssh\advance_storage_deploy" -N '""'
$ Get-Content "$HOME\.ssh\advance_storage_deploy.pub"
```

On the server, allow it with the forced command (one line, paste your public key):

```bash
sudo install -d -o deploy -g deploy -m 700 /home/deploy/.ssh
echo 'command="/srv/advance-storage/infra/server/deploy-gate.sh",restrict ssh-ed25519 AAAA...yourkey github-deploy' \
  | sudo tee /home/deploy/.ssh/authorized_keys
sudo chown deploy:deploy /home/deploy/.ssh/authorized_keys && sudo chmod 600 /home/deploy/.ssh/authorized_keys
```

`restrict` turns off forwarding, the terminal and everything else; `command=` replaces whatever the client asks for with the gate script.

Let SSH accept the new user:

```bash
sudo sed -i 's/^AllowUsers maks$/AllowUsers maks deploy/' /etc/ssh/sshd_config.d/00-hardening.conf
sudo sshd -t && sudo systemctl reload ssh
```

Check from your PC: the gate must refuse everything but a deploy.

```powershell
$ ssh -i "$HOME\.ssh\advance_storage_deploy" -o IdentitiesOnly=yes deploy@SERVER_IP "ls"
Refused: only 'deploy <dev|prod> <tag>' is allowed
```

### 5. Nginx and the certificate

Nginx can't start with configs that point to a certificate that doesn't exist yet, so it starts with port 80 only.

The dev password (the user name can be anything):

```bash
cd /srv/advance-storage/infra/edge
sudo -v
# The password goes in through stdin: no prompt in the pipe, nothing in the shell history
read -rsp 'New dev password: ' DEVPW; echo
printf '%s\n' "$DEVPW" | sudo docker run --rm -i httpd:2.4-alpine htpasswd -niB maks | sudo tee nginx/dev.htpasswd >/dev/null; unset DEVPW
sudo chown root:101 nginx/dev.htpasswd && sudo chmod 640 nginx/dev.htpasswd   # 101 is nginx in the image
```

Start with port 80 only:

```bash
sudo mv nginx/conf.d/prod.conf nginx/conf.d/prod.conf.off
sudo mv nginx/conf.d/dev.conf nginx/conf.d/dev.conf.off
sudo docker compose up -d
```

Certbot from snap (IP certificates need version 5.4 or newer):

```bash
sudo snap install --classic certbot
sudo ln -sf /snap/bin/certbot /usr/local/bin/certbot
certbot --version

sudo certbot certonly --webroot -w /srv/advance-storage/edge/acme \
  --preferred-profile shortlived --ip-address SERVER_IP \
  --cert-name edge \
  --deploy-hook "docker exec advance-edge-nginx nginx -s reload"
```

The certificate lives 6 days. Renew it with 3 days left (Certbot's timer runs twice a day). Add this line at the top of `/etc/letsencrypt/renewal/edge.conf`, above `[renewalparams]`:

```
renew_before_expiry = 3 days
```

```bash
sudo certbot renew --dry-run
```

Now the TLS configs:

```bash
sudo mv nginx/conf.d/prod.conf.off nginx/conf.d/prod.conf
sudo mv nginx/conf.d/dev.conf.off nginx/conf.d/dev.conf
sudo docker compose up -d --force-recreate
```

Until a stack runs, its port answers `502`. That's expected.

### 6. Backups

```bash
sudo cp /srv/advance-storage/infra/server/systemd/advance-backup.* /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now advance-backup.timer
systemctl list-timers advance-backup.timer
```

Dumps go to `/srv/advance-storage/backups`. They're on the same disk as the database, so download one now and then:

```powershell
$ scp "advance-storage:/srv/advance-storage/backups/prod-*.dump" .\backups\
```

### 7. GitHub

In **Settings → Secrets and variables → Actions**, add repository secrets:

| Secret               | Value                                                  |
| -------------------- | ------------------------------------------------------ |
| `DEPLOY_HOST`        | The server IP                                          |
| `DEPLOY_SSH_KEY`     | Contents of `advance_storage_deploy` (the private key) |
| `DEPLOY_KNOWN_HOSTS` | The server's host key line (below)                     |

The host key, so CI talks only to your server. On your PC:

```powershell
$ ssh-keyscan -t ed25519 SERVER_IP
```

Check that its fingerprint matches the server's own before you trust it:

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub   # on the server
```

```powershell
$ ssh-keyscan -t ed25519 SERVER_IP | ssh-keygen -lf -   # on your PC, must print the same SHA256
```

Paste the `ssh-keyscan` line (`SERVER_IP ssh-ed25519 AAAA...`) as `DEPLOY_KNOWN_HOSTS`.

Then delete the private key from your PC: GitHub has it, and a new one is quick to make.

In **Settings → Environments**, create `dev` and `prod`. Optional: on `prod`, add yourself under **Required reviewers**, so every prod deploy waits for your click.

## ====== FIRST DEPLOY ======

### Dev

Push `dev` and wait until the Deploy jobs are green.

Upload the pack (icons and models) from your PC:

```powershell
$ scp -r storage/pack advance-storage:/tmp/pack
```

Then on the server, put it in place and fill the catalog:

```bash
sudo rsync -a --delete /tmp/pack/ /srv/advance-storage/pack/ && rm -rf /tmp/pack
sudo chmod -R a+rX /srv/advance-storage/pack

sudo /srv/advance-storage/infra/server/seed.sh dev
```

The first admin (the password is printed once):

```bash
cd /srv/advance-storage
sudo IMAGE_TAG="$(cat dev.tag)" docker compose -p as-dev --env-file dev.env -f infra/compose.app.yaml \
  run --rm --no-deps api node --import tsx src/scripts/create-admin.ts YourNick
```

Open `https://SERVER_IP:8443`. The browser warns about nothing: the certificate is real. Basic auth first, then the app's login.

### Prod

Merge `dev` into `main` and push. Then the same as dev, with `prod`: `seed.sh prod`, and `create-admin` with `-p as-prod --env-file prod.env` and `prod.tag`.

From then on, dev can be refreshed with prod's data:

```bash
sudo /srv/advance-storage/infra/server/copy-prod-to-dev.sh
```

It removes every session and every unused invite, so nothing issued on prod works on dev.

## ====== DAY TO DAY ======

| Task                          | How                                                                    |
| ----------------------------- | ---------------------------------------------------------------------- |
| Deploy                        | Push `dev` or `main`                                                   |
| See what runs                 | `cat /srv/advance-storage/{prod,dev}.tag`, `sudo docker ps`            |
| Logs                          | `sudo docker compose -p as-prod logs -f api` (or `web`, `postgres`)    |
| Updated seed dumps or pack    | Deploy, upload the pack if it changed, then `sudo .../seed.sh <stack>` |
| Changed something in `infra/` | Step 2 again, then restart what changed                                |
| Backup by hand (before risk)  | `sudo -u deploy /srv/advance-storage/infra/server/backup.sh`           |

### Rollback

The easiest: open the old commit's CI run in GitHub Actions and **Re-run all jobs**. It builds (from cache) and deploys that commit.

Without GitHub, if the old images are still on the server (unused images are kept for 7 days):

```bash
sudo docker images 'ghcr.io/bytestoryofficial/advance-storage-api'
sudo /srv/advance-storage/infra/server/deploy.sh prod sha-<old commit>
```

Migrations only go forward. If the bad release changed the database, restore a backup instead:

```bash
cd /srv/advance-storage
sudo docker compose -p as-prod --env-file prod.env -f infra/compose.app.yaml stop api web
sudo docker compose -p as-prod --env-file prod.env -f infra/compose.app.yaml exec -T postgres \
  pg_restore -U advance -d advance_storage --clean --if-exists --no-owner < backups/prod-<date>.dump
sudo /srv/advance-storage/infra/server/deploy.sh prod sha-<commit that matches the backup>
```

## ====== TROUBLESHOOTING ======

- **`denied` while pulling from ghcr.io**: on GitHub, open the package (your profile, **Packages**), **Package settings → Manage Actions access**, and give the repository read access.
- **502 on a port**: that stack isn't running or isn't healthy. `sudo docker compose -p as-dev ps`.
- **Deploy waits, then fails on `--wait`**: a health check fails. `sudo docker compose -p as-dev logs api`.
- **Certificate expired**: `sudo certbot renew` and check `/var/log/letsencrypt/letsencrypt.log`. Port 80 must stay open for the challenge.
- **Logged out on dev after a prod login**: check `SESSION_COOKIE_NAME` in `dev.env`.

## ====== CLEANUP ======

`apps/web` has stray `pnpm-workspace.yaml`, `pnpm-lock.yaml` and `emo-test.mjs` from commit 981bd78. Not used by anything; safe to remove in a separate commit.
