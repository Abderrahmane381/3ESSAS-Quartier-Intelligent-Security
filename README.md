# 3ESSAS — monorepo

Prototype of a **residential parking management** platform (French UI): incidents, parking places, guards, planning, missions, check-in, residents and a documentary assistant.

## Repository layout

| Path | What it is | Stack | State |
| --- | --- | --- | --- |
| `maquette/front-end/` | The application UI (the prototype screens) | TanStack Start, React 19, Vite, Tailwind v4 | ✅ runs, wired to the API |
| `maquette/backend/` | The API behind the prototype | FastAPI, SQLAlchemy 2.0 (async), PostgreSQL, Pydantic v2 | ✅ runs, 29 tests green |
| `Site vitrine/` | Public marketing site for the V2 concept | TanStack Start, Vite | ✅ runs, front-end only by design |
| `3ESSAS-etude/` | Academic documents (framing, specs, UML, risks, AI) | PDF | 📄 reference |
| `docs/` | Plan and notes (`backend-maquette.md`, `accounts.md`) | Markdown | 📄 |

> The front-end reads and writes **real data through the API**: no fixture data remains in `src/`. Start the API before the front-end.

## Quickest start — Docker (recommended)

Everything (PostgreSQL + FastAPI + TanStack Start UI, behind an nginx proxy) runs
with Docker, and a pre-generated demo dump is loaded automatically — no Python,
Node, Bun or Postgres install required. From the `maquette/` folder:

```bash
cp .env.example .env          # optional: sensible defaults exist without it
docker compose up --build     # first run builds images and imports the demo dump
```

Then open:

- **App** → <http://localhost:8080>
- **API docs (Swagger)** → <http://localhost:8080/docs>

Stop with `docker compose down` (add `-v` to wipe the database volume). The
dump lives in `maquette/database/init/01-dump.sql`; helper scripts
`maquette/scripts/{seed-db,dump-db,reset-db}.sh` regenerate/refresh/reset the
data. Full details: **`maquette/DOCKER.md`**.

Prefer running the services directly on the host? Follow the manual steps below.

## Prerequisites

- **Bun** ≥ 1.2 (`bun --version`)
- **uv** with Python 3.12 (`uv --version`) — uv downloads/manages the interpreter
- **PostgreSQL** ≥ 16 running locally (`pg_isready`)

## Quick start (4 steps)

### 1. Create the databases (once)

```bash
psql -h localhost -U postgres
```

```sql
CREATE ROLE "3essas" LOGIN PASSWORD '3essas';
CREATE DATABASE "3essas_dev" OWNER "3essas";
CREATE DATABASE "3essas_test" OWNER "3essas";
\q
```

If the role/databases already exist, skip this step.

### 2. Install and seed the backend

```bash
cd maquette/backend
cp .env.example .env          # defaults already point to 3essas_dev
uv sync --python 3.12
uv run python -m app.seed     # schema + referential data
uv run python -m app.generate --seed 42 --incidents 40 --residents 12
                              # randomized sample data ingested into PostgreSQL
```

### 3. Run the backend

```bash
# still in maquette/backend
uv run uvicorn app.main:app --reload --port 8000
```

- API → <http://localhost:8000/api>
- Interactive docs (Swagger) → <http://localhost:8000/docs>
- Health check → <http://localhost:8000/api/health>

### 4. Run the front-end (in a second terminal)

```bash
cd maquette/front-end
bun install
bun run dev
```

Open the URL printed by Vite (usually <http://localhost:5173>). Choosing a role on the login page opens the matching demo account (`demo1234`).

## Demo accounts

All accounts use the password **`demo1234`** — see `docs/accounts.md`.

| Email | Role | Scope |
| --- | --- | --- |
| `admin@3essas.test` | Administrateur | all 3 sites |
| `gestionnaire@3essas.test` | Gestionnaire | all 3 sites |
| `securite@3essas.test` | Responsable sécurité | all 3 sites |
| `gardien@3essas.test` | Gardien | Les Orangers (`AG-02`) |
| `parking@3essas.test` | Agent parking | Les Orangers (`AG-01`) |
| `resident@3essas.test` | Résident | Les Orangers (`RES-001`) |

These accounts are used by both the API and the front-end login (the role selector picks the account).

## URLs and ports

| Service | URL |
| --- | --- |
| Front-end (Vite) | http://localhost:5173 |
| Backend API | http://localhost:8000/api |
| Swagger UI | http://localhost:8000/docs |
| PostgreSQL | `localhost:5432` (`3essas` / `3essas`) |

The API allows CORS for `http://localhost:3000`, `http://localhost:5173` and `http://localhost:8080` (see `CORS_ORIGINS` in `maquette/backend/.env`). If your Vite port differs, add it there and restart the API.

## Tests

```bash
# backend — needs 3essas_test
uv run --directory maquette/backend pytest -q
uv run --directory maquette/backend ruff check .

# end-to-end HTTP checks (API must be running)
python3 maquette/backend/scripts/smoke_api.py

# front-end
bun run --cwd maquette/front-end test
bun run --cwd maquette/front-end lint

# marketing site (optional)
bun run --cwd "Site vitrine" test
```

The backend suite rebuilds the schema and re-seeds fixtures for every test, so it never depends on previous runs.

## Useful commands

```bash
# reset the dev data to the original fixtures
uv run --directory maquette/backend python -m app.seed

# rebuild the front-end bundle
bun run --cwd maquette/front-end build

# type/lint check the front-end
bun run --cwd maquette/front-end lint
```

## What actually works

| Feature | Backend | Front-end |
| --- | --- | --- |
| Login + role-based modules | ✅ session cookie, RBAC, site scoping | ✅ role selector → demo account |
| Incidents (declare → qualify → assign → close) | ✅ state machine, history, metrics | ✅ list, filters, detail, transitions |
| Parking (zones, places, history) | ✅ idempotent updates + append-only history | ✅ plan, status change, history |
| Agents, shifts, missions, pointage | ✅ overlap detection, signed QR | ✅ planning, punch, missions |
| Residents, cards, requests | ✅ decision flow, card blocking | ✅ records, card toggle, requests |
| Dashboard | ✅ real aggregates | ✅ computed from API data |
| Assistant | ✅ keyword search + refusal over documents | ✅ API keyword search |

Next steps: add Alembic before any schema change, then the mission approval circuit.

## Documentation

- `maquette/backend/README.md` — endpoints, config, MVP shortcuts
- `docs/backend-maquette.md` — domain model, rules, implementation status
- `maquette/front-end/README.md` — prototype screens and scope

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `psql: syntax error` on `CREATE DATABASE 3essas_dev` | Database names starting with a digit must be quoted: `CREATE DATABASE "3essas_dev"`. |
| `null value in column "user_id"` / empty lists after seeding | Run the seed again; the schema is created on app startup and by `python -m app.seed`. |
| `401 UNAUTHENTICATED` from the API | Log in first; the session is an httpOnly cookie — browser calls need `credentials: "include"`. |
| CORS error in the browser | Add the exact Vite origin to `CORS_ORIGINS` in `maquette/backend/.env` and restart uvicorn. |
| `uv sync` picks Python 3.14 and a wheel fails | Force the managed interpreter: `uv venv --python 3.12` then `uv sync`. |
| Port already in use | Front-end: `bun run dev -- --port 5174` (and add the origin to CORS). Backend: `--port 8001`. |
| Both projects at once fail to start | Run the backend and the front-end in separate terminals; they do not share a port. |
