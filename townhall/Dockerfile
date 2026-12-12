# Townhall app image. Build context is the PARENT of the dev and
# townhall clones (see docker-compose.yml); paths below are relative
# to that parent. Linux only.
FROM node:24-bookworm-slim

# Pinned pnpm (matches packageManager across WHC repos). Installed
# directly rather than via Corepack so the image does not depend on
# Corepack being bundled with the Node build.
RUN npm install --global pnpm@12.29.0

WORKDIR /app

# Workspace manifests first, for layer caching.
COPY townhall/package.json townhall/pnpm-lock.yaml townhall/pnpm-workspace.yaml ./
COPY townhall/apps/townhall/package.json apps/townhall/package.json
COPY townhall/packages/legitblock-utils/package.json packages/legitblock-utils/package.json
COPY townhall/packages/forum-core/package.json packages/forum-core/package.json
COPY townhall/packages/common-types/package.json packages/common-types/package.json
RUN pnpm install --frozen-lockfile

COPY townhall/ ./
RUN pnpm --filter townhall build

# File-backed stores live on the compose volume. The app auto-seeds
# the genesis ledger + forum on first request against an empty dir.
ENV NODE_ENV=production \
    LEGITBLOCK_DATA_DIR=/data/legitblock \
    FORUM_DATA_DIR=/data/forum
RUN mkdir -p /data/legitblock /data/forum
EXPOSE 3000
CMD ["pnpm", "--filter", "townhall", "start"]
