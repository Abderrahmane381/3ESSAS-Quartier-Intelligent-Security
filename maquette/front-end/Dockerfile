# syntax=docker/dockerfile:1
#
# 3ESSAS maquette UI — TanStack Start (SSR) built with Vite/Nitro.
#
# Build context: maquette/front-end
#   docker build -t 3essas-frontend maquette/front-end
#
# The production bundle is generated with the Nitro `node-server` preset so it
# runs on a plain Node image instead of Cloudflare (the Lovable default).
#
# VITE_API_URL is baked in at BUILD time (Vite inlines VITE_* variables). It
# defaults to "/api" so the browser talks to the same origin, which the nginx
# reverse proxy routes to the FastAPI container (no CORS, same-site cookie).
#
ARG VITE_API_URL=/api

# --------------------------------------------------------------------------
# Stage 1 — install dependencies and build the SSR bundle
# --------------------------------------------------------------------------
FROM oven/bun:1.3 AS build

WORKDIR /app

# Re-declare the global build arg INSIDE the stage — a pre-FROM ARG is not
# visible here, which would make ENV VITE_API_URL expand to an empty string.
ARG VITE_API_URL=/api

# Dependencies first so this layer is cached across source-only changes.
COPY package.json bun.lock bunfig.toml ./
RUN bun install --frozen-lockfile

# Build-time configuration.
ENV NODE_ENV=production
ENV NITRO_PRESET=node-server
ENV VITE_API_URL=${VITE_API_URL}

# Source (see .dockerignore for exclusions).
COPY . .

RUN bun run build

# --------------------------------------------------------------------------
# Stage 2 — minimal runtime with the self-contained Nitro output
# --------------------------------------------------------------------------
FROM node:22-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000 \
    HOST=0.0.0.0

# Nitro bundles server dependencies, so only the .output folder is required.
COPY --from=build /app/.output ./.output

RUN useradd --create-home --uid 10001 appuser \
    && chown -R appuser:appuser /app
USER appuser

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=5s --start-period=20s --retries=5 \
    CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", ".output/server/index.mjs"]
