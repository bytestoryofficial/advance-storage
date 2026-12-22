# The same major as .node-version, so dev, CI and production run one Node
ARG NODE_VERSION=24
ARG PNPM_VERSION=12.16.1

# ============================================ BASE ============================================

FROM node:${NODE_VERSION}-slim AS base
ARG PNPM_VERSION
RUN npm install --global pnpm@${PNPM_VERSION}
WORKDIR /repo

# ============================================ MANIFESTS ============================================

FROM base AS manifests
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/config/package.json packages/config/
COPY packages/db/package.json packages/db/
COPY packages/model-render/package.json packages/model-render/
COPY packages/pack-tools/package.json packages/pack-tools/
COPY packages/shared/package.json packages/shared/

# ============================================ BUILD ============================================

FROM manifests AS build
RUN --mount=type=cache,id=pnpm-store,target=/pnpm-store \
  pnpm install --frozen-lockfile --store-dir /pnpm-store --filter "@advance-storage/api..."

COPY packages packages
COPY apps/api apps/api

RUN DATABASE_URL=postgresql://build:build@localhost:5432/build \
  pnpm --filter @advance-storage/db generate

# ============================================ PRODUCTION DEPENDENCIES ============================================

FROM manifests AS prod-deps
RUN --mount=type=cache,id=pnpm-store,target=/pnpm-store \
  pnpm install --frozen-lockfile --prod --store-dir /pnpm-store --filter "@advance-storage/api..."

# ============================================ MIGRATE ============================================

FROM build AS migrate
WORKDIR /repo/packages/db
# Prisma's migration engine needs OpenSSL, which the slim image doesn't have
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
# Binaries run directly, not through pnpm: pnpm checks the dependencies first and tries to reinstall them,
# but they're fixed when the image is built. No update checks either: there's no internet to reach
ENV PATH=/repo/packages/db/node_modules/.bin:$PATH \
  CHECKPOINT_DISABLE=1
# The Prisma CLI downloads its engine on first use, but on the server this container has no internet:
# fetch it now, while building
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build prisma version
USER node
CMD ["prisma", "migrate", "deploy"]

# ============================================ RUNTIME ============================================

FROM node:${NODE_VERSION}-slim AS runtime
ENV NODE_ENV=production
WORKDIR /repo

COPY --from=prod-deps /repo ./
COPY --from=build /repo/packages/config packages/config
COPY --from=build /repo/packages/shared/src packages/shared/src
COPY --from=build /repo/packages/shared/tsconfig.json packages/shared/
COPY --from=build /repo/packages/model-render/src packages/model-render/src
COPY --from=build /repo/packages/model-render/tsconfig.json packages/model-render/
COPY --from=build /repo/packages/pack-tools/src packages/pack-tools/src
COPY --from=build /repo/packages/pack-tools/tsconfig.json packages/pack-tools/
COPY --from=build /repo/packages/db/src packages/db/src
COPY --from=build /repo/packages/db/tsconfig.json packages/db/
COPY --from=build /repo/apps/api/src apps/api/src
COPY --from=build /repo/apps/api/tsconfig.json apps/api/

WORKDIR /repo/apps/api
USER node
EXPOSE 3001

HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3001/health/live').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["node", "--import", "tsx", "--import", "./src/instrument.ts", "src/index.ts"]
