#!/usr/bin/env bash
# Regenerate the randomized demo data inside the running stack.
#
#   ./scripts/seed-db.sh                 # default reproducible dataset (seed 42)
#   SEED=7 INCIDENTS=60 ./scripts/seed-db.sh
#
# This clears the operational tables and re-creates referential + operational
# data. Run ./scripts/dump-db.sh afterwards to persist it into the shipped dump.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

SEED="${SEED:-42}"
INCIDENTS="${INCIDENTS:-40}"
RESIDENTS="${RESIDENTS:-12}"

echo "→ Starting database + backend…"
docker compose up -d --build db backend

echo "→ Waiting for the backend to become healthy…"
backend_id="$(docker compose ps -q backend)"
until [ "$(docker inspect -f '{{.State.Health.Status}}' "$backend_id" 2>/dev/null)" = "healthy" ]; do
  sleep 2
done

echo "→ Seeding demo data (seed=$SEED incidents=$INCIDENTS residents=$RESIDENTS)…"
docker compose exec -T backend python -m app.generate \
  --seed "$SEED" --incidents "$INCIDENTS" --residents "$RESIDENTS"

echo "✓ Demo data regenerated. Run ./scripts/dump-db.sh to refresh the dump file."
