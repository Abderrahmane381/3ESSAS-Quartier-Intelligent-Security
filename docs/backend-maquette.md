# 3ESSAS — Backend plan for the `maquette/` prototype

Status: stack decided — **Python + FastAPI + SQLAlchemy + PostgreSQL** (no Prisma, no Node ORM)
Last updated: 2026-12-08

---

## 0. Implementation status (MVP)

The backend exists at `maquette/backend/` and runs against a local PostgreSQL database. Commands, accounts, endpoint list and the deliberate shortcuts are in `maquette/backend/README.md`.

| Area | Status |
| --- | --- |
| Schema, referential seed + **randomized data generator** (`app.generate`, seeded RNG, state-machine-valid incident histories) | ✅ |
| Session auth (Argon2id + opaque cookie), `GET /me` (role, modules, home path), logout/revocation | ✅ |
| RBAC policy map + site scoping (403 / 404 outside scope) | ✅ |
| Incidents: list/filter, detail, declare, transitions with the state machine, assignment constraints | ✅ |
| Parking: zones with counts, places, idempotent state change + append-only history | ✅ |
| Planning: agents, shifts with overlap detection, missions + status, pointage with signed fixed QR and server-side Entrée/Sortie alternation | ✅ |
| Residents: scoped reads, card toggle, requests + decision (accepted loss request blocks the card) | ✅ |
| Dashboard aggregates (period + site) | ✅ |
| Documentary assistant (keyword scoring, refusal, citations) | ✅ |
| Tests: 29 backend tests (smoke, auth, RBAC, rules, generator) + 10 frontend tests + `scripts/smoke_api.py` | ✅ |
| **Front-end wired to the API** (`api/client.ts`, `api/types.ts`, API-backed `demo-store.tsx`, no fixture data left in `src/`) | ✅ |
| Deferred: Alembic migrations, mission approval circuit, `audit_log`, rate limiting | ⏳ |

Sections 1–10 below remain the reference plan; where they differ from the code, **`maquette/backend/README.md` is authoritative**.

---

## 1. Project context

The repository contains **two separate projects** that must not be confused:

| Folder | What it is | State |
| --- | --- | --- |
| `Site vitrine/` | Public, French, marketing site for the **3ESSAS V2** residential-parking SaaS concept (5 pages: home, features, outlook, project, contact). | Front-end only, no auth, no backend, no persistence. Contact form validates but never sends. |
| `maquette/front-end/` | The **original academic application mockup** (archived from commit `c88fa30`), recovered as a standalone TanStack Start project. | Front-end only, French UI, all data in memory, all actions simulated. |
| `maquette/backend/` | MVP API for the prototype. | FastAPI + SQLAlchemy 2.0 (async) + PostgreSQL, 24 tests, seeded fixtures. |
| `3ESSAS-etude/` | Academic documents: framing, specifications, UML, modelling, risk register, AI dossier (PDF). | Reference only. |

The product idea (from `Site vitrine/src/lib/site-content.ts`):

> A back-office + field application for **residential parking management**: zones and places, manual place status tracking, guard check-in/out via a fixed QR code, guard profiles/roles, hybrid missions (manager-created + guard-requested with validation), incident declaration → assignment → resolution, and a supervisor dashboard.

So the mockup is not a throwaway: **it is the functional specification of the future product**. The goal now is to keep its screens and replace its fake in-memory state with a real, persisted backend.

### Current technical state of `maquette/front-end/`

- TanStack Start (Vite 8, React 19, `@tanstack/react-router` 1.170, `@tanstack/react-start` 1.168) with file-based routes in `src/routes/`.
- `src/lib/mock-data.ts` holds all seeded fictional data (`INITIAL_INCIDENTS`, `INITIAL_SHIFTS`, `INITIAL_MISSIONS`, `INITIAL_POINTAGES`, `PARKING_ZONES`, `INITIAL_PLACES`, `INITIAL_PLACE_HISTORY`, `INITIAL_RESIDENTS`).
- `src/lib/demo-store.tsx` is a React Context + `useState` store: **all mutations live in memory**, only the selected role is kept in `localStorage` (`3essas-maquette-role`).
- `src/lib/incidents.ts`, `src/lib/planning.ts`, `src/lib/roles.ts`, `src/lib/assistant.ts` contain the **business rules as pure functions** — these are the rules the backend must enforce identically.
- `src/server.ts` is only an SSR error wrapper. **No API, no database, no auth.**
- Existing tests (`src/test/rules.test.ts`) already encode invariants: incident transitions, shift overlap detection, RBAC module access, assistant refusal, average take-charge delay.

---

## 2. What "adding a backend" means here

Replace every simulated action with a persisted, authorized, auditable one:

1. **Real authentication** — the `demo / demo` + role picker becomes email/password login (seeded accounts per role) with a server-side session.
2. **Real authorization** — the RBAC helpers in `roles.ts` move server-side; the client only *hides* what the server already *refuses*.
3. **Real persistence** — incidents, shifts, missions, pointages, places/history, residents/cards/requests in a database, with append-only history.
4. **Real business rules** — the pure functions (`canTransition`, `conflictsWith`, `isOpen`, `takeChargeMinutes`…) become server-side validators, not client-side conveniences.
5. **Real audit trail** — every status change records who / when / why.

Explicit **non-goals** (keep the integrity the mockup claims):

- No payments, no billing, no real access-card hardware.
- No parking sensors / IoT — place states stay **manual**.
- No emergency dispatch or safety guarantee ("the platform never replaces emergency services").
- The assistant stays a **documentary** assistant over a small corpus, with refusal when nothing matches — not a general chatbot.
- No rewriting of history rows: corrections are new events.

---

## 3. Stack (decided)

### Backend: Python + FastAPI + SQLAlchemy 2.0 + PostgreSQL

A **separate service** in `maquette/backend/`, consumed by `maquette/front-end/` over HTTP/JSON. Not Prisma, not a Node ORM, not TanStack server functions.

| Concern | Choice | Notes |
| --- | --- | --- |
| Runtime | Python 3.12+ | `uv` for venv + deps: `uv sync`, `uv add`, `uv run …`. |
| Web framework | FastAPI | Async handlers; `/openapi.json` is the contract. |
| ORM | SQLAlchemy 2.0 async (`asyncpg`) | `Mapped[...]` declarative models, explicit `select()` — no lazy loading surprises in async. |
| Migrations | Alembic | One migration per phase; always review the autogenerated SQL. |
| Validation / DTO | Pydantic v2 + `pydantic-settings` | Separate request and response models per aggregate. |
| Database | PostgreSQL 16 | `text[]` for document keywords, `citext` for emails, `CHECK` constraints for the French statuses. |
| Auth | Argon2id (`argon2-cffi`) + opaque session cookie | `httpOnly`, `Secure`, `SameSite`, session row in DB for revocation. |
| QR signing | HMAC-SHA256 with `QR_SECRET` (`pyjwt` or `hmac`) | Fixed per-site payload, verified server-side. |
| Rate limiting | `slowapi` | On `/auth/login` and `/assistant/ask`. |
| Lint / format | `ruff`, `ruff format` | |
| Tests | `pytest` + `pytest-asyncio` + `httpx.ASGITransport` | Against a real disposable Postgres with migrations applied. |
| Server | `uvicorn` (dev), `gunicorn -k uvicorn.workers.UvicornWorker` (prod) | `Dockerfile` in `maquette/backend/`. |

Why FastAPI fits here: the domain is a small, rule-heavy CRUD API with explicit status machines and an append-only audit trail — exactly what Pydantic validation + service functions with transactions handle well. Porting `assistant.ts` (keyword scoring, refusal when no match) is also trivial in Python with **no LLM required**.

### Front-end consumption (`maquette/front-end/`)

`maquette/front-end/` keeps its screens but becomes a client of the API:

- One `fetch` wrapper in `src/lib/api/client.ts` — `VITE_API_URL`, `credentials: "include"`, error-envelope parsing, `401` → redirect to login.
- `@tanstack/react-query` (already installed) per domain, exposing the **same member names** as the current `demo-store.tsx`.
- CORS: exact origin allow-list with `allow_credentials=True` (never `*`), `allow_methods` limited to what the API uses.
- Recommended: generate TS types from `GET /openapi.json` (`openapi-typescript`) in a `bun run api:types` script so DTO drift fails the build.

### Backend layout

```
maquette/backend/
  pyproject.toml
  alembic.ini
  Dockerfile
  .env.example
  app/
    main.py              # FastAPI app, router registration, CORS, exception handlers
    core/
      config.py          # pydantic-settings: DATABASE_URL, SESSION_SECRET, QR_SECRET, CORS_ORIGINS
      db.py              # async engine + sessionmaker, get_session dependency
      security.py        # argon2 hash/verify, session tokens, QR HMAC sign/verify
      errors.py          # DomainError hierarchy -> { code, message, details }
      policies.py        # RBAC matrix (port of maquette/front-end/src/lib/roles.ts)
    models/              # SQLAlchemy 2.0 models, one file per aggregate
    schemas/             # Pydantic v2 request/response DTOs
    api/
      deps.py            # get_session, get_current_user, require("capability")
      routes/            # auth.py, me.py, incidents.py, agents.py, parking.py,
                         # residents.py, dashboard.py, assistant.py
    services/            # business rules, one module per domain, transactional
    enums.py             # StrEnum: IncidentStatus, Priority, PlaceState, ...
    seed.py              # ports the INITIAL_* fixtures (idempotent, --reset)
  alembic/versions/
  tests/
```

Error envelope and status codes (uniform across the API):

- Body: `{ "code": "SHIFT_CONFLICT", "message": "…", "details": {...} }`.
- `400` malformed usage, `401` unauthenticated, `403` policy denied, `404` not found / out of scope, `409` state or uniqueness conflict (transitions, shift overlap, duplicate punch), `422` business-rule violation.
- FastAPI also returns `422` for Pydantic validation: give those a distinct `code: "VALIDATION_ERROR"` via a `RequestValidationError` handler so clients can tell them apart.

### Rejected alternatives

- **TanStack Start server functions + Node ORM** — one deployable, but a Python service boundary is the requirement; keeping both worlds would duplicate the rules.
- **Prisma / Drizzle** — excluded by decision.
- **FastAPI + Django ORM** — Django ORM without Django is a half-measure; SQLAlchemy 2.0 is the async standard.
- **FastAPI + SQLModel** — good DX, but it fuses ORM and DTO layers; this domain needs distinct shapes for audit/event rows versus API payloads.

---

## 4. Domain model

Mermaid ERD (database tables, snake_case):

```mermaid
erDiagram
  SITE ||--o{ PARKING_ZONE : has
  SITE ||--o{ INCIDENT : "declared at"
  SITE ||--o{ AGENT : "assigned to"
  SITE ||--o{ RESIDENT : hosts

  PARKING_ZONE ||--o{ PLACE : contains
  PLACE ||--o{ PLACE_CHANGE : "history"

  AGENT ||--o{ SHIFT : works
  AGENT ||--o{ MISSION : performs
  AGENT ||--o{ POINTAGE : punches
  AGENT ||--o{ INCIDENT : "handles"

  INCIDENT ||--o{ INCIDENT_EVENT : "audit trail"

  RESIDENT ||--|| CARD : owns
  RESIDENT ||--o{ RESIDENT_REQUEST : asks

  USER }o--|| ROLE : has
  USER |o--|| AGENT : "may be"
  USER |o--|| RESIDENT : "may be"

  DOCUMENT ||--o{ DOCUMENT_CHUNK : "split into"
```

### Tables and key fields

| Table | Fields | Notes |
| --- | --- | --- |
| `site` | `id, code, name, address, timezone, is_active` | Seed the 3 mockup residences: Les Orangers, Al Andalous, Les Palmiers. |
| `user` | `id, email, password_hash, full_name, role, is_active, created_at` | `role ∈ {resident, agent_parking, gardien, gestionnaire, responsable_securite, admin}` (exact ids from `roles.ts`). |
| `user_site` | `user_id, site_id` | Data scoping: non-admin users only see their site(s). Manager may cover several. |
| `agent` | `id, code (AG-01…), full_name, fonction, phone, site_id, user_id?` | `fonction ∈ {Agent parking, Gardien, Agent de sécurité}`. |
| `shift` | `id, agent_id, date, start_time, end_time, site_id, label` | Overlap rule enforced in a transaction. |
| `mission` | `id, code, title, agent_id, site_id, starts_at, ends_at, status, source` | `status ∈ {Planifiée, En cours, Terminée, Annulée}`; `source ∈ {manager, guard_request}` for the "hybrid missions" of the vitrine. |
| `pointage` | `id, agent_id, type, at, source, qr_token_id` | `type ∈ {Entrée, Sortie}`; `source ∈ {qr, manual}`. |
| `incident` | `ref, category, priority, status, site_id, zone_label, declared_at, agent_id?, description, declarant_label, created_by` | `ref` = `INC-YYYY-NNNN`, generated atomically per year. |
| `incident_event` | `id, incident_id, status, at, author_user_id, author_label, comment` | **Append-only**. The incident's `status` is derived/cached from the latest event. |
| `parking_zone` | `id, code (A–D), name, site_id, level` | |
| `place` | `id, zone_id, code (A-01…), state, updated_at` | `state ∈ {Libre, Occupée, Indisponible}`. |
| `place_change` | `id, place_id, from_state, to_state, author_user_id, author_label, at, reason?` | Append-only history. |
| `resident` | `id, code (RES-001…), full_name, site_id, unit_label, user_id?` | |
| `card` | `id, resident_id, number, status` | `status ∈ {Active, Bloquée}`. |
| `resident_request` | `id, resident_id, type, status, created_at, decided_at?, decided_by?, comment?` | `type ∈ {Blocage de carte (perte), Renouvellement de carte, Accès visiteur ponctuel, Mise à jour du logement}`; `status ∈ {En attente, Acceptée, Refusée}`. |
| `document` | `id, title, reference, excerpt, keywords text[], site_id?` | The 5 fictitious sources of `assistant.ts`; GIN index on `keywords`. |
| `document_chunk` | `id, document_id, text, embedding?` | Only needed if you later add semantic search. |
| `session` | `id, user_id, created_at, expires_at, user_agent, ip` | Or use signed cookies; store anyway for revocation. |
| `audit_log` | `id, actor_user_id, action, entity, entity_id, payload_json, at` | Cross-cutting actions not covered by the two history tables (logins, card toggles, role changes). |

Design notes:

- **Site-scoped, not global, codes.** Place codes and incident refs are per-year/per-site unique. Keep `ref` unique globally for the API path `/incidents/:ref`.
- **Human-readable labels are stored too** (`declarant_label`, `author_label`, `zone_label`) so the audit trail stays readable even if a user is renamed/deactivated — the mockup displays `Gardien (simulé)` style labels.
- **Incident `zone`** in the mockup is a fixed list (`Entrée principale, Parking, Bâtiment A, Bâtiment B, Espaces verts, Local poubelles`) that differs from parking zones (`A–D`). Keep them as two separate concepts: `incident.zone_label` (enum per site, stored) and `parking_zone` (physical parking structure). Do **not** merge them.
- **Statuses as `VARCHAR` + `CHECK`**, not Postgres `ENUM`: adding a status later is a plain constraint swap instead of `ALTER TYPE`. Keep the Python `StrEnum` in `app/enums.py` as the single source of both the constraint values and the Pydantic literals.
- **UUID primary keys** for rows exposed in URLs (`incident`, `place`, `resident`…); keep the human codes (`INC-2026-0149`, `A-07`, `RES-001`) as unique business columns.

---

## 5. Business rules to implement (must match the existing pure functions)

### 5.1 Incident state machine (`src/lib/incidents.ts`)

```
Nouveau  → Qualifié | Rejeté
Qualifié → Affecté  | Rejeté
Affecté  → En cours
En cours → Vérifié
Vérifié  → Clos | En cours   (reopen for rework)
Clos     → (terminal)
Rejeté   → (terminal)
```

Server contract for every transition:

- Reject any transition not in the table → `409 INVALID_TRANSITION` (state conflict, per the envelope in section 3).
- `→ Affecté` **requires** `agentId` of an active agent belonging to the incident's site → `422 ASSIGNEE_REQUIRED` / `422 AGENT_OUT_OF_SITE`.
- `→ Rejeté` requires a comment (rejection motive is shown in the UI).
- Every accepted transition appends an `incident_event` **and** updates `incident.status` **in the same transaction**.
- The comment for `Affecté` is composed as `` `Affecté à ${agentName} — ${note}` `` to match the mockup wording.
- Derive `takeChargeMinutes` (declaration → first `Affecté`) and `averageTakeChargeMinutes` server-side for the dashboard; do not trust client-computed KPIs.

### 5.2 RBAC (from `src/lib/roles.ts` — encode as a server-side policy map)

| Capability | resident | agent_parking | gardien | gestionnaire | resp. sécurité | admin |
| --- | :-: | :-: | :-: | :-: | :-: | :-: |
| Modules visible | incidents, parking, residents, assistant | incidents, agents, parking | incidents, agents, assistant | dashboard, incidents, agents, parking, residents, assistant | dashboard, incidents, agents, assistant | all |
| Declare incident | ✓ (own site) | ✓ | ✓ | ✓ | ✓ | ✓ |
| Qualify / assign / reject / close | – | – | – | ✓ | ✓ | ✓ |
| Work incident (En cours / Vérifié) | – | ✓ | ✓ | ✓ | ✓ | ✓ |
| Edit place state | – | ✓ | – | ✓ | – | ✓ |
| Manage cards / decide requests | – | – | – | ✓ | – | ✓ |
| Plan shifts / create missions | – | – | – | ✓ | ✓ | ✓ |
| Punch check-in/out | – | own | own | – | – | – |

Implementation notes:

- The **module menu** must be computed server-side (`GET /me → { role, modules, homePath }`) so the client never invents access.
- Enforce **row-level scope**: `WHERE site_id = ANY(user.site_ids)` for every list/read, except `admin`. Never rely on the UI to hide other sites.
- Residents may only read their **own** resident record, card and requests, and only their own site's incidents summary.

### 5.3 Shift conflicts (`src/lib/planning.ts`)

- Same `agent_id` + same `date` + `start < other.end && other.start < end` ⇒ conflict.
- Back-to-back shifts (06:00–14:00 then 14:00–22:00) are **not** a conflict.
- Invalid range (`end <= start`) → `422 INVALID_RANGE`.
- Creating a conflicting shift → `409 SHIFT_CONFLICT`, response body lists the conflicting shift ids (the mockup returns them to the UI).
- Do the check and the insert **inside one transaction** with a row lock on the agent to avoid concurrent double-booking.

### 5.4 Pointage (`punch`)

- The server owns the alternation: last punch `Entrée` ⇒ next is `Sortie`, and vice-versa. Never let the client choose the type.
- Punching twice within a short window (e.g. < 60 s) → ignore or `409 DUPLICATE_PUNCH` (decide).
- A guard can only punch for **themselves**; only `gestionnaire|admin` can create a manual punch for someone else, and it must be flagged `source = manual`.
- QR check-in v1: the guard is authenticated and scans a **fixed** per-site QR that encodes a signed payload (`siteId`, `zoneId`, `issuedAt`, signature). Verify signature + site match server-side. No sensor, no dynamic code.

### 5.5 Parking places

- Same-state update is a **no-op** (no history row) — the mockup does exactly this.
- Every real change writes `place_change` with `from`, `to`, actor and optional `reason`.
- `Indisponible` should ideally require a reason (maintenance, water leak, marking) — the mockup examples always have one.
- Place state changes must be **idempotent** and never overwrite the previous history row.

### 5.6 Residents, cards, requests

- Card status toggling (`Active ↔ Bloquée`) is `gestionnaire|admin` only, logged in `audit_log` with a reason.
- Request lifecycle: `En attente → Acceptée | Refusée`, terminal, decided-by and decided-at recorded; `Refusée` should carry a comment (the mockup shows "Demande incomplète").
- A `Blocage de carte (perte)` request that is **accepted** should block the card in the same transaction (state consistency the mockup does not model yet — a good improvement to make explicit).
- Residents can create requests only for themselves.

### 5.7 Dashboard aggregates

Single endpoint returning, for a `siteId` + `period` (`today | 7d | 30d`) filter:

- `openIncidents` total, and counts by `status` and by `priority`
- `averageTakeChargeMinutes` (null when no assigned incident)
- `parkingOccupancy` per zone: `{ libre, occupee, indisponible, taux }`
- `shiftsToday` / `missionsInProgress`
- `recentActivity` — last N `incident_event` + `place_change` + `request` rows, normalized to `{ at, actor, label, kind }`

Keep the aggregation in SQL — a few `select(func.count())…group_by()` queries composed in `app/services/dashboard.py` (or a single CTE) — it must be reproducible for tests. The mockup's fixed `REF_NOW` must be replaced by a real clock (`datetime.now(UTC)`) with `from`/`to` passed explicitly as query parameters (never "now" implied server-side, or tests become flaky).

### 5.8 Documentary assistant (`src/lib/assistant.ts`)

v1 — no LLM required, keep it honest:

- `POST /assistant/ask` with `{ question }` → server-side tokenization (NFD normalization, stopwords), keyword scoring over `document.keywords`, best 2 sources, refusal when score = 0.
- Response shape mirrors `AssistantAnswer`: `{ status: "answered", reponse, sources[] } | { status: "refused", message }`.
- Every answer must cite the document `reference` (e.g. `PROC-INC-02, §2`).
- If you add an LLM later: ground the prompt **only** on retrieved excerpts, keep the refusal path, and store the question + cited sources in `audit_log`. The `LOVABLE_API_KEY` must stay out of browser code (see `Site vitrine/AGENTS.md`).

---

## 6. API surface

Served by FastAPI under the `/api` prefix; `GET /api/openapi.json` is the source of truth and the generated TS types come from it. Paths below are the resource routes.

### Auth & identity

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/auth/login` | `{ email, password }` → sets session cookie; returns `{ user, role, modules, homePath }`. Rate-limited, generic error message. |
| POST | `/auth/logout` | Revokes session. |
| GET | `/me` | Current user, role, allowed modules, home path, scoped sites. |
| POST | `/me/password` | Self-service password change. |

### Incidents

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/incidents?site=&status=&priority=&q=&page=` | Scoped list + counts for filter chips. |
| GET | `/incidents/:ref` | Detail + full event history. |
| POST | `/incidents` | Declare. Server assigns `ref`, `declared_at`, `status = Nouveau`, `declarant_label`. |
| POST | `/incidents/:ref/transitions` | `{ to, agentId?, comment? }` → validated by the state machine. |
| GET | `/incidents/metrics?site=&from=&to=` | `takeChargeMinutes` avg, open vs closed. |

### Agents / planning / missions / pointage

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/agents` | Scoped list, with current shift + last punch. |
| GET | `/shifts?date=&site=` | Planning grid. |
| POST | `/shifts` | Conflict-checked, `409` on overlap. |
| DELETE | `/shifts/:id` | `gestionnaire|admin`, audited. |
| GET | `/missions?date=&status=` | |
| POST | `/missions` | Manager creation **and** guard request (`source`). |
| POST | `/missions/:id/status` | Validated status set. |
| POST | `/missions/:id/decision` | Approve/reject a guard-requested mission (validation circuit). |
| POST | `/pointage/scan` | `{ qrPayload }` → verifies signature, alternates type, returns the created `Pointage`. |
| GET | `/pointage?agentId=&from=&to=` | Own history unless manager. |

### Parking

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/parking/zones?site=` | Zones + place counts. |
| GET | `/parking/places?site=&zone=` | Places with state. |
| PATCH | `/parking/places/:id` | `{ state, reason? }` → no-op if unchanged, writes history. |
| GET | `/parking/history?site=&place=&from=&to=` | |
| POST | `/parking/zones`, `POST /parking/places` | Manager: structure the parking (vitrine feature "Configurer"). |

### Residents / cards / requests

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/residents?site=&q=` | Scoped; resident sees only self. |
| GET | `/residents/:id` | Profile + card + requests. |
| PATCH | `/residents/:id/card` | `{ status, reason }` — manager only. |
| POST | `/residents/:id/requests` | Resident self-service. |
| POST | `/requests/:id/decision` | `{ status: Acceptée | Refusée, comment? }`. |

### Dashboard & assistant

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/dashboard?site=&period=` | One aggregated payload (see 5.7). |
| POST | `/assistant/ask` | Grounded answer + sources, or refusal. |
| GET | `/assistant/sources` | Public, read-only document list. |

---

## 7. Migration path in the front-end (no screen rewrite)

1. Keep `src/lib/*` pure functions on the client for UX only (disable buttons, preview conflicts). The **authority** is `maquette/backend/app/services/*`. Guard against drift with mirrored fixture tests on both sides (the same transition table and the same overlap cases as `maquette/front-end/src/test/rules.test.ts`).
2. Add `src/lib/api/client.ts` (`VITE_API_URL`, `credentials: "include"`, error-envelope parsing, `401` → redirect to login) and `src/lib/api/types.ts` generated from `openapi-typescript`.
3. Replace `DemoProvider` with React Query hooks `src/lib/queries/incidents.ts`, `shifts.ts`, `parking.ts`, `residents.ts`, `session.ts`, each exposing the **same member names** as the current store (`incidents`, `addIncident`, `changeIncidentStatus`, `shifts`, `addShift`, `punch`, `setPlaceState`, `toggleCard`, `addRequest`, `decideRequest`) so routes only change their import and can be migrated module by module.
4. `useDemoWithRole()` becomes `useSession()` backed by `GET /api/me` (`role`, `modules`, `homePath`), so `_espace.tsx` guards keep working.
5. `mock-data.ts` stops being runtime state; it stays as the **reference fixture** that `maquette/backend/app/seed.py` reproduces (same names — `Y. Démo`, `Résident Fictif 01`, `INC-2026-0149`…), so screenshots and tests stay stable.
6. Wire `VITE_API_URL` in `maquette/front-end/` and the exact Vite origin in `CORS_ORIGINS` on the API.
7. Remove the "Maquette académique — données fictives" banner only when the app writes real data; until then keep it honest.

---

## 8. Implementation plan (ordered, testable)

### Phase 0 — Foundations
- [ ] Scaffold `maquette/backend/`: `uv init`, then `uv add fastapi "uvicorn[standard]" "sqlalchemy[asyncio]" asyncpg alembic pydantic-settings argon2-cffi pyjwt slowapi` and dev deps `pytest pytest-asyncio httpx ruff`.
- [ ] Choose Postgres (local Docker or hosted) and set `DATABASE_URL`, `SESSION_SECRET`, `QR_SECRET`, `CORS_ORIGINS` in `maquette/backend/.env` (never committed; ship `.env.example`).
- [ ] Write the SQLAlchemy models from section 4 (`VARCHAR` + `CHECK` for statuses, `citext` email, `text[]` keywords), then `alembic revision --autogenerate` and **review the SQL by hand**.
- [ ] `app/seed.py`: port the `INITIAL_*` constants (3 sites, 5 agents, 4 parking zones + places, 10 incidents, 6 shifts, 6 missions, 3 pointages, 4 residents, 5 documents). Idempotent, with `--reset`; run via `uv run python -m app.seed`.
- [ ] `GET /api/health` (app + DB round-trip), `Dockerfile`, `ruff check`/`ruff format` in CI.

### Phase 1 — Auth, sessions, RBAC
- [ ] Password hashing (Argon2id), seeded accounts per role (e.g. `gestionnaire@3essas.test`).
- [ ] `POST /api/auth/login` sets an opaque session cookie; `GET /api/me` returns `modules` + `homePath`; logout revokes the session row.
- [ ] `app/core/policies.py` mirroring section 5.2, exposed as FastAPI dependencies (`Depends(require("incident:manage"))`), plus `Depends(get_current_user)`; domain errors mapped to the `{ code, message, details }` envelope in `app/core/errors.py`.
- [ ] `_espace.tsx` guard fed by `/api/me`.
- [ ] Replace the `demo / demo` form; keep a "demo mode" note in the README only.

### Phase 2 — Incidents (highest value, clearest rules)
- [ ] List/detail/declare/transition + event history.
- [ ] Shared transition validator; `409`/`422` codes; metrics endpoint.
- [ ] Tests: every legal transition, every illegal one, missing assignee, out-of-site agent, terminal states.

### Phase 3 — Parking
- [ ] Zones/places read, `PATCH place` with history, history endpoint, occupancy counts.
- [ ] Tests: same-state no-op, reason optionality, history immutability.

### Phase 4 — Agents, planning, missions, pointage
- [ ] Shifts CRUD with conflict detection (transactional).
- [ ] Missions CRUD + status set + guard-request validation circuit.
- [ ] Pointage: server-side alternation + signed QR payload verification.
- [ ] Tests: overlap/no-overlap scenarios from `rules.test.ts`, punch alternation, tampered QR.

### Phase 5 — Residents, cards, requests
- [ ] Scoped reads, card toggle + audit, request creation + decision, accepted-loss-request blocks the card.

### Phase 6 — Dashboard
- [ ] Aggregation endpoint with explicit `period` and `siteId`; identical numbers to the mockup for the seeded dataset (a strong regression test).

### Phase 7 — Assistant
- [ ] Port `answerQuestion` server-side over the `document` table; refusal path tested; citation format preserved.

### Phase 8 — Hardening
- [ ] Pydantic v2 request/response models on every route (`model_config = ConfigDict(extra="forbid")`), uniform error envelope `{ code, message, details? }`.
- [ ] Rate limiting (`slowapi`) on `/api/auth/login` and `/api/assistant/ask`.
- [ ] Audit log for logins, role changes, card toggles, deletions.
- [ ] Integration tests against a disposable Postgres (`alembic upgrade head` + seed per session, transactional rollback per test).
- [ ] Redirect to login on `401`; loading/error/empty states in each route.
- [ ] GDPR notes: personal data list, retention, deletion/anonymization procedure.
- [ ] Pin dependency versions in `uv.lock` and run `ruff check`, `pytest`, and the frontend `bun run test` in CI.

---

## 9. Definition of done for the prototype backend

- A manager logs in, sees real counts, declares an incident and drives it to `Clos`; another user's session sees the change.
- A guard logs in, sees only their own site, punches in/out, updates a place, and cannot qualify an incident.
- A resident logs in, sees only themselves, requests a card renewal, and cannot see other residents.
- Creating an overlapping shift, skipping an incident status, or assigning an agent from another site is **refused by the server**, not just hidden in the UI.
- `uv run pytest` covers the backend rules and `bun run test` the frontend; a fresh `alembic upgrade head && uv run python -m app.seed` reproduces the mockup dataset exactly.

---

## 10. Open questions to settle before coding

1. **Hosting & origins** — a dedicated `api.` subdomain or a reverse-proxied `/api` on the same domain? This determines the cookie flags (`SameSite=Lax` vs `None` + `Secure`) and the exact `CORS_ORIGINS` list.
2. **Multi-site model** — does one manager own all 3 residences (admin-like) or is each residence a tenant with its own manager? This changes row-level scoping.
3. **Guard accounts vs agent records** — one login per agent (1:1) or shared site logins with per-agent selection at punch time? The QR check-in flows assume authenticated guards.
4. **Missions from requests** — should an approved guard request *become* a mission automatically, or stay a separate record with a link?
5. **Place `Indisponible`** — is a reason mandatory? Who can set it (currently `agent_parking` and `gestionnaire`)?
6. **Pointage rules** — one punch per shift only, or free alternation? Should late/early punches be flagged?
7. **Assistant** — stays keyword-based (deterministic, testable) or gains an LLM with citations? If LLM: which gateway and where do keys live?
8. **Data residency / retention** — how long are incident histories and audit logs kept?

---

## References in the codebase

| Concern | File |
| --- | --- |
| Product vision, features, roles | `Site vitrine/src/lib/site-content.ts` |
| Project rules (no backend claim on the public site) | `Site vitrine/AGENTS.md` |
| Mockup description and scope | `maquette/front-end/README.md` |
| Incident state machine | `maquette/front-end/src/lib/incidents.ts` |
| Shift conflicts | `maquette/front-end/src/lib/planning.ts` |
| RBAC matrix | `maquette/front-end/src/lib/roles.ts` |
| Assistant corpus + refusal | `maquette/front-end/src/lib/assistant.ts` |
| Seed data | `maquette/front-end/src/lib/mock-data.ts` |
| Current fake store (to be replaced) | `maquette/front-end/src/lib/demo-store.tsx` |
| Rules already tested | `maquette/front-end/src/test/rules.test.ts` |
| Backend implementation, endpoints, accounts | `maquette/backend/README.md` |
