# syntax=docker/dockerfile:1

FROM node:22.23-alpine AS builder
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# Nitro output is self-contained: no node_modules in the runtime image.
FROM node:22.23-alpine
ARG BUILD_VERSION=dev
LABEL org.opencontainers.image.title="exchange-rates-frontend" \
      org.opencontainers.image.licenses="BUSL-1.1" \
      org.opencontainers.image.version="${BUILD_VERSION}"
WORKDIR /app
ENV NODE_ENV=production \
    APP_VERSION=${BUILD_VERSION} \
    HOST=0.0.0.0 \
    PORT=3000
COPY --from=builder --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health >/dev/null || exit 1
CMD ["node", ".output/server/index.mjs"]
