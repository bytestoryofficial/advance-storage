# The same major as .node-version, so dev, CI and production run one Node
ARG NODE_VERSION=24
ARG PNPM_VERSION=12.16.1

# ============================================ BASE ============================================

FROM node:${NODE_VERSION}-slim AS base
ARG PNPM_VERSION
RUN npm install --global pnpm@${PNPM_VERSION}
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /repo

# ============================================ BUILD ============================================

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/config/package.json packages/config/
COPY packages/db/package.json packages/db/
COPY packages/model-render/package.json packages/model-render/
COPY packages/pack-tools/package.json packages/pack-tools/
COPY packages/shared/package.json packages/shared/

RUN --mount=type=cache,id=pnpm-store,target=/pnpm-store \
  pnpm install --frozen-lockfile --store-dir /pnpm-store --filter "@advance-storage/web..."

COPY packages packages
COPY apps/api apps/api
COPY apps/web apps/web

RUN DATABASE_URL=postgresql://build:build@localhost:5432/build \
  pnpm --filter @advance-storage/db generate

ARG API_ORIGIN=http://api:3001
ENV API_ORIGIN=${API_ORIGIN}

ARG NEXT_PUBLIC_SENTRY_DSN=
ENV NEXT_PUBLIC_SENTRY_DSN=${NEXT_PUBLIC_SENTRY_DSN}

RUN pnpm --filter @advance-storage/web build

# ============================================ RUNTIME ============================================

FROM node:${NODE_VERSION}-slim AS runtime
ENV NODE_ENV=production \
  NEXT_TELEMETRY_DISABLED=1 \
  HOSTNAME=0.0.0.0 \
  PORT=3000
WORKDIR /app

COPY --from=build /repo/apps/web/.next/standalone ./
COPY --from=build /repo/apps/web/.next/static apps/web/.next/static
COPY --from=build /repo/apps/web/public apps/web/public

USER node
EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/login').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["node", "apps/web/server.js"]
