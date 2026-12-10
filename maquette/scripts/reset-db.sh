#!/usr/bin/env bash
# Wipe the database volume and rebuild the whole stack from scratch.
#
# On the fresh volume, PostgreSQL automatically restores database/init/*.sql,
# so the app comes back with the bundled demo data.
#
#   ./scripts/reset-db.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "→ Removing containers and the database volume…"
docker compose down -v

echo "→ Recreating the stack…"
docker compose up -d --build

echo "✓ Stack reset. Database rebuilt from database/init/*.sql."
echo "  App:      http://localhost:${PROXY_PORT:-8080}"
echo "  API docs: http://localhost:${BACKEND_PORT:-8000}/docs"
