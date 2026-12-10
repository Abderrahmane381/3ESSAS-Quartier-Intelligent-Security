# Docker — 3ESSAS maquette (full stack)

Run the whole prototype — **PostgreSQL + FastAPI + TanStack Start UI** — with a
single command. No local Python, Node, Bun or Postgres install is required; only
Docker.

---

## What you get

| Service | Image / build | Role |
| --- | --- | --- |
| `db` | `postgres:18-alpine` | Database. Restores the bundled demo dump on first start. |
| `backend` | `backend/Dockerfile` (uv + Python 3.12) | FastAPI API at `/api`. |
| `frontend` | `front-end/Dockerfile` (Bun build → Node runtime) | TanStack Start SSR app. |
| `proxy` | `nginx:1.27-alpine` | Single public entry point: UI + `/api` + API docs. |

```
                 ┌───────────────────────────────────────────┐
  browser ──────▶│  proxy (nginx)  :8080                      │
                 │   /        ──────────────▶ frontend :3000  │  (SSR + assets)
                 │   /api/*   ──────────────▶ backend  :8000  │  (FastAPI)
                 │   /docs    ──────────────▶ backend  :8000  │  (Swagger)
                 └───────────────────────────────────────────┘
                                     │
                                     ▼
                              db (postgres) :5432
```

The UI and API share **one origin** (`http://localhost:8080`), so the session
cookie is same-site and there is no CORS round-trip in the browser.

---

## Prerequisites

- **Docker Engine ≥ 24** (or Docker Desktop) with the Compose v2 plugin.
- Nothing else. Images install their own Python / Node / Bun / Postgres.

> On Linux you may need to start the daemon first (e.g. Docker Desktop:
> `systemctl --user start docker-desktop`, or the system service `docker`).

---

## Quick start

From the `maquette/` directory:

```bash
# 1. (optional) create a local config; sensible defaults exist without it
cp .env.example .env

# 2. build images and start everything (first run downloads the base images)
docker compose up --build

# 3. open the app
#    UI          → http://localhost:8080
#    API docs    → http://localhost:8080/docs   (or :8000/docs directly)
```

The first `db` start **automatically restores the demo dump** from
`database/init/01-dump.sql`, so the app is immediately populated with demo
sites, incidents, residents, parking places, etc. — no seeding step needed.

To run in the background:

```bash
docker compose up --build -d
docker compose ps            # wait until all services are "healthy"
docker compose logs -f       # follow logs (Ctrl+C to stop following)
```

Stop everything:

```bash
docker compose down          # keeps the database volume (data persists)
docker compose down -v       # also deletes the database volume (next start re-imports the dump)
```

---

## Demo accounts

All accounts use the password **`demo1234`**. The login page's role selector
picks the matching account automatically.

| Email | Role |
| --- | --- |
| `admin@3essas.test` | Administrateur |
| `gestionnaire@3essas.test` | Gestionnaire |
| `securite@3essas.test` | Responsable sécurité |
| `gardien@3essas.test` | Gardien |
| `parking@3essas.test` | Agent parking |
| `resident@3essas.test` | Résident |

---

## The data dump (`database/init/01-dump.sql`)

The repository ships a **PostgreSQL plain-SQL dump** that contains the full
schema **and** the reproducible demo dataset (referential data + randomized
operational data). It is how "bring your own machine" users get a populated app
with zero extra commands.

**How it is loaded:** `docker-compose.yml` mounts `database/init/` into the
Postgres container's `/docker-entrypoint-initdb.d` directory. Postgres runs
every `*.sql` file there **only when the data volume is empty** (i.e. the very
first start, or after `docker compose down -v`).

### Regenerate the dump

After changing the seed/generator or wanting a different dataset:

```bash
# 1. regenerate randomized demo data inside the running stack
./scripts/seed-db.sh
#    or, with a custom reproducible dataset:
SEED=7 INCIDENTS=60 RESIDENTS=20 ./scripts/seed-db.sh

# 2. export the current database back to the shipped dump
./scripts/dump-db.sh
```

`seed-db.sh` runs `python -m app.generate` inside the backend container;
`dump-db.sh` runs `pg_dump` inside the `db` container and writes
`database/init/01-dump.sql` (portable flags: `--no-owner --no-privileges`).

### Restore the dump manually (e.g. into an existing database)

```bash
# pipe the dump straight into the running database container
docker compose exec -T db psql -U 3essas -d 3essas < database/init/01-dump.sql
```

### Reset to a pristine, dump-populated database

```bash
./scripts/reset-db.sh          # = docker compose down -v && docker compose up --build -d
```

---

## Configuration (`.env`)

`docker-compose.yml` reads `maquette/.env` (see `.env.example`). All values have
defaults, so the stack runs without the file.

| Variable | Default | Purpose |
| --- | --- | --- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | `3essas` | Database role, password and name. |
| `SESSION_SECRET` | `dev-session-secret` | HMAC key for session token hashes. |
| `QR_SECRET` | `dev-qr-secret` | HMAC key for parking QR payloads. |
| `SESSION_TTL_HOURS` | `12` | Session lifetime. |
| `CORS_ORIGINS` | `["http://localhost:8080", …]` | Allowed browser origins (JSON array). |
| `VITE_API_URL` | `/api` | API base baked into the UI build (**build-time**). |
| `PROXY_PORT` | `8080` | Host port for the app (nginx). |
| `BACKEND_PORT` | `8000` | Host port for direct API/Swagger access. |
| `DB_PORT` | `5433` | Host port to reach PostgreSQL (5432 is often taken by a local Postgres). |

> **Changing `VITE_API_URL`** requires a rebuild of the frontend because Vite
> inlines it: `docker compose build frontend && docker compose up -d`.

> **Production note:** `POSTGRES_PASSWORD`, `SESSION_SECRET` and `QR_SECRET`
> must be replaced before exposing the stack anywhere but localhost. The
> session cookie is set with `secure=False` for local HTTP; terminate TLS and
> enable `Secure` cookies behind a real domain.

---

## Common commands

```bash
# status / health
docker compose ps

# follow logs (one service or all)
docker compose logs -f backend
docker compose logs -f

# rebuild after code changes
docker compose up -d --build
docker compose up -d --build backend     # just one service

# open a psql shell in the database
docker compose exec db psql -U 3essas -d 3essas

# run a python command inside the API container
docker compose exec backend python -c "import app.main; print('ok')"

# run the backend test suite against the containerized code (dev deps are not
# installed in the image, so run tests locally with uv — see the README)
```

### Connect to the database

PostgreSQL is published on the host at **`localhost:5433`** (container `5432`),
so a local GUI (DBeaver, pgAdmin, TablePlus…) or `psql` can connect directly:

```
Host:     localhost
Port:     5433
Database: 3essas
User:     3essas
Password: 3essas
URL:      postgresql://3essas:3essas@localhost:5433/3essas
```

```bash
# from the host, using a local psql client
psql "postgresql://3essas:3essas@localhost:5433/3essas"

# or a shell inside the container
docker compose exec db psql -U 3essas -d 3essas
```

Change the host port with `DB_PORT` in `.env` (e.g. set `DB_PORT=5432` if you have
no local Postgres).

---

## File map (Docker-related)

```
maquette/
├── docker-compose.yml          # the four services
├── .env.example                # copy to .env to override defaults
├── backend/
│   ├── Dockerfile              # uv-based FastAPI image
│   └── .dockerignore
├── front-end/
│   ├── Dockerfile              # Bun build → Nitro node-server → Node runtime
│   └── .dockerignore
├── docker/
│   └── nginx.conf              # reverse proxy: / → SSR, /api & /docs → FastAPI
├── database/
│   ├── README.md
│   └── init/
│       └── 01-dump.sql         # demo schema + data (auto-loaded on fresh volume)
└── scripts/
    ├── dump-db.sh              # export the current DB to database/init/01-dump.sql
    ├── seed-db.sh              # regenerate randomized demo data in the stack
    └── reset-db.sh             # drop the volume and rebuild from the dump
```

---

## How the images are built

### Backend (`backend/Dockerfile`)

- Base: `ghcr.io/astral-sh/uv:python3.12-bookworm-slim`.
- Installs **production dependencies only** from `pyproject.toml` + `uv.lock`
  (`uv sync --frozen --no-dev`) into `/opt/venv` — the dev group (pytest, ruff,
  httpx) is excluded.
- Runs `uvicorn app.main:app --host 0.0.0.0 --port 8000` as a non-root user.
- Healthcheck hits `/api/health`, which runs `SELECT 1`, so it only reports
  healthy once the database is reachable.

### Frontend (`front-end/Dockerfile`)

- Build stage: `oven/bun:1.3`, `bun install --frozen-lockfile`, then
  `bun run build` with `NITRO_PRESET=node-server`.
  - The Lovable tooling defaults to Cloudflare; this forces a plain **Node
    server** output (`.output/server/index.mjs`) that runs in Docker.
  - `VITE_API_URL` (default `/api`) is inlined at build time.
- Runtime stage: `node:22-slim`, copies only `.output` (Nitro bundles its server
  dependencies), runs `node .output/server/index.mjs` as a non-root user.

### Proxy (`docker/nginx.conf`)

Routes `/api/*` to the backend (path preserved to match the `/api` prefix),
`/docs`, `/redoc`, `/openapi.json` to FastAPI, and everything else to the SSR
frontend.

---

## Troubleshooting

**`Cannot connect to the Docker daemon`**
Start Docker Desktop (`systemctl --user start docker-desktop`) or the system
service, then check `docker ps`.

**Port already in use (`8080` / `8000`)**
Change `PROXY_PORT` / `BACKEND_PORT` in `.env`, or map the database to `5433`
(see above). This machine commonly has a local Postgres on `5432` — that is why
the compose database publishes no host port.

**The app loads but data is empty**
The dump only loads into a *fresh* volume. Run `docker compose down -v` then
`docker compose up --build`, or restore manually with the `psql` command above.

**Login shows "API indisponible"**
Open the app through the proxy at **http://localhost:8080** (not `:3000`, `:5173`
or `:8000`). If you rebuilt after changing `VITE_API_URL`, refresh the browser.
Confirm the API with `curl http://localhost:8080/api/health` — it should return
`{"status":"ok","database":"ok"}`.

**Changed `VITE_API_URL` but nothing happened**
It is a build-time variable: `docker compose build frontend && docker compose up -d`.

**Frontend build fails resolving packages**
The build downloads npm packages inside the container; ensure the daemon has
network access. The `bun.lock` is used (`--frozen-lockfile`) for reproducibility.

**Login cookie not sticking**
Access the app through the proxy (`http://localhost:8080`) so UI and API share
one origin. The cookie is `SameSite=Lax` and not `Secure` (local HTTP only).
