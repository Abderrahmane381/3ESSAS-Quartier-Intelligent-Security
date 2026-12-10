# 3ESSAS API — MVP backend for the `maquette/` prototype

FastAPI + SQLAlchemy 2.0 (async) + PostgreSQL. No Prisma, no Node server.

Scope: make the screens of `maquette/` work against real persisted data — auth, RBAC, incidents, parking, planning, missions, pointage, residents, dashboard, documentary assistant. It is an **MVP prototype**: small, readable, tested, no queue/worker/search infrastructure.

> **Docker:** the whole stack (this API + PostgreSQL + the front-end) also runs
> with `docker compose up --build` from `maquette/`. See **`maquette/DOCKER.md`**.
> The image installs production dependencies only and serves `/api` behind nginx.

---

## Quickstart

Requires PostgreSQL running locally and `uv`. Commands below are run from the repository root.

```bash
# 1. database (once)
psql -h localhost -U postgres
#   CREATE ROLE "3essas" LOGIN PASSWORD '3essas';
#   CREATE DATABASE "3essas_dev" OWNER "3essas";
#   CREATE DATABASE "3essas_test" OWNER "3essas";

# 2. dependencies
cd maquette/backend
uv sync --python 3.12

# 3. config
cp .env.example .env        # adjust DATABASE_URL / secrets if needed

# 4. schema + data
uv run python -m app.seed       # referential + demo fixtures
# or, randomized sample data (recommended for the UI):
uv run python -m app.generate --seed 42 --incidents 60 --residents 20

# 5. run
uv run uvicorn app.main:app --reload --port 8000
```

- API: <http://localhost:8000/api>
- OpenAPI (interactive): <http://localhost:8000/docs>

The schema is created with `Base.metadata.create_all` on startup — **Alembic is intentionally deferred** until the model stabilises. Both commands are idempotent: they clear the operational tables first.

### Randomized data

`app.generate` keeps the referential (sites, zones, agents, users, documents) and regenerates the operational data with a seeded RNG:

```bash
uv run python -m app.generate --seed 7 \
  --incidents 40 --residents 12 --shifts 24 --missions 16 \
  --history 40 --requests 18 --pointages 20
```

Incidents are built by walking the real state machine (with matching assignment agents), and every run with the same `--seed` produces the same dataset.

---

## Demo accounts

Every account uses the password **`demo1234`**.

| Email | Role | Scope |
| --- | --- | --- |
| `admin@3essas.test` | Administrateur | all 3 sites |
| `gestionnaire@3essas.test` | Gestionnaire | all 3 sites |
| `securite@3essas.test` | Responsable sécurité | all 3 sites |
| `gardien@3essas.test` | Gardien | Les Orangers (agent `AG-02`) |
| `parking@3essas.test` | Agent parking | Les Orangers (agent `AG-01`) |
| `resident@3essas.test` | Résident | Les Orangers (`RES-001`) |

Login sets an httpOnly session cookie (`3essas_session`). Send requests with `credentials: "include"` from the browser.

---

## Endpoints

All routes are prefixed with `/api`. Request/response bodies use **camelCase** (`siteCode`, `agentCode`, `declaredAt`…).

| Area | Routes |
| --- | --- |
| Health | `GET /health` |
| Auth | `POST /auth/login`, `POST /auth/logout`, `GET /me` |
| Reference | `GET /sites`, `GET /agents` |
| Incidents | `GET /incidents`, `POST /incidents`, `GET /incidents/{ref}`, `POST /incidents/{ref}/transitions` |
| Planning | `GET /shifts`, `POST /shifts`, `GET /missions`, `POST /missions`, `POST /missions/{id}/status` |
| Pointage | `GET /pointage/qr?site=`, `POST /pointage/punch`, `GET /pointage` |
| Parking | `GET /parking/zones`, `GET /parking/places`, `PATCH /parking/places/{id}`, `GET /parking/history` |
| Residents | `GET /residents`, `GET /residents/{code}`, `PATCH /residents/{code}/card`, `POST /residents/{code}/requests`, `POST /requests/{id}/decision` |
| Dashboard | `GET /dashboard?site=&period=today\|7d\|30d` |
| Assistant | `GET /assistant/sources`, `POST /assistant/ask` |

Error envelope: `{ "code": "SHIFT_CONFLICT", "message": "…", "details": {…} }`
with `400/401/403/404/409/422`, and `code: "VALIDATION_ERROR"` for Pydantic input errors.

### Rules enforced server-side

- Incident machine: `Nouveau → Qualifié|Rejeté → Affecté → En cours → Vérifié → Clos` (`Vérifié → En cours` allowed). `Affecté` requires an active agent of the incident's site; `Rejeté` requires a comment.
- Capabilities per role (`app/core/policies.py`), mirroring `maquette/src/lib/roles.ts`; every list is scoped to the user's sites.
- Shift overlap (`same agent + same day + overlapping times`) → `409 SHIFT_CONFLICT`; back-to-back shifts are allowed.
- Place updates are idempotent (`changed: false` on same state) and append to history.
- Pointage alternates `Entrée`/`Sortie` server-side; the QR payload is an HMAC-signed `site:issued` token.
- Requests: `En attente → Acceptée|Refusée`; a refusal requires a comment; accepting a card-loss request blocks the card.
- Assistant is keyword-based over the `documents` table and **refuses** when no document matches (no LLM).

---

## Tests

```bash
uv run pytest -q          # 29 tests: smoke, auth, RBAC, rules, generator
uv run ruff check .

# end-to-end HTTP checks against a running server:
python3 scripts/smoke_api.py
```

Tests run against `3essas_test` and rebuild the schema + fixtures before **every** test, so they are order-independent. `scripts/smoke_api.py` mirrors what the front-end loads after login, then exercises a punch, a place update and a resident request.

---

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql+psycopg://3essas:3essas@localhost:5432/3essas_dev` | SQLAlchemy async URL |
| `SESSION_SECRET` | dev value | HMAC key for session token hashes |
| `QR_SECRET` | dev value | HMAC key for parking QR payloads |
| `SESSION_TTL_HOURS` | `12` | Session lifetime |
| `CORS_ORIGINS` | `["http://localhost:3000", …]` | Exact browser origins allowed with credentials |

---

## Deliberate MVP shortcuts (documented, not hidden)

| Shortcut | Why | Next step |
| --- | --- | --- |
| `create_all` instead of Alembic | schema still moving fast | add Alembic once models freeze |
| `INC-YYYY-NNNN` computed from the max existing ref | single-process prototype | use a sequence/counter table under concurrency |
| Mission approval circuit not modelled | missions are created with a `source` but approve/reject is a separate story | add `decision` fields + endpoint |
| No `audit_log` table | incident events and place changes already give the operational trail | add for logins/card toggles/role changes |
| No rate limiting | local prototype | `slowapi` on `/auth/login` and `/assistant/ask` |
| `secure=False` on the cookie | local http | `Secure` + `SameSite` per final domain |
| `phone` never seeded | not displayed by the mockup | fill from the real source |

---

## Front-end integration (done)

`maquette/front-end/` no longer holds any fixture data:

- `src/lib/api/client.ts` — `fetch` wrapper (`VITE_API_URL`, `credentials: "include"`, `{code, message, details}` errors).
- `src/lib/api/types.ts` — camelCase DTOs of this API.
- `src/lib/demo-store.tsx` — keeps the same `useDemo()` interface as the old mockup store, but every read/write now goes through the API and rows are mapped to the UI types (`site` code → display name, `events` → `historique`, …).
- `src/lib/mock-data.ts` — types and closed lists only.

The login page maps each demo role to its seeded account, so choosing a role opens a real session cookie.
