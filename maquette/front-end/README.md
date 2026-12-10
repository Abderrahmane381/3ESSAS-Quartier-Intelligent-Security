# 3ESSAS — Maquette académique originale

This folder preserves the original French, front-end-only 3ESSAS mockup from commit `c88fa30`. The current V2 promotional site remains at the repository root; this is a separate project, not a page of that site.

> **Docker:** the UI is built with the Nitro `node-server` preset and served
> behind nginx together with the API and database. Run the full stack with
> `docker compose up --build` from `maquette/` — see **`maquette/DOCKER.md`**.

## Run locally

From the repository root:

```sh
cd maquette/front-end
bun install
bun run dev
```

Open the local address printed by the development server. The API backend lives in `../backend` (see the root `README.md`); this app still runs on its own in-memory demo data.

## Tests

```sh
bun run test
```

## Included screens

- Simulated login and role-based menus: Résident, Agent parking, Gardien, Gestionnaire, Responsable sécurité, Administrateur.
- Dashboard: four indicators, site/period filters, recent activity.
- Incidents: list, declaration, details and status history.
- Agents and missions: planning, simulated check-in/out and schedule conflicts.
- Parking: four fictional zones, manual space status changes and history.
- Residents and cards (**Conditionnel**): fictional profiles, card status and requests; no transactions.
- Documentary assistant (**Expérimental**): fictional sources and refusal when no source matches; no real AI.

Use `demo / demo` and select a role to try the simulated login. These are example values, not real credentials; the form checks only that both fields are filled.

Every page displays **« Maquette académique — données fictives »**. No real authentication, database or operational service is included. Only the selected fictional role is retained in browser storage; other changes disappear after reload.

The original source, styling, dependencies and tests are preserved. Repository metadata, Lovable project metadata, installed dependencies and build output are intentionally excluded.
