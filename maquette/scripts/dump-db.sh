#!/usr/bin/env bash
# Regenerate database/init/01-dump.sql from the CURRENT contents of the running
# PostgreSQL container. Use this after re-seeding to refresh the shippable dump.
#
#   ./scripts/dump-db.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

# Load .env so POSTGRES_USER / POSTGRES_DB match the running container.
if [ -f "$ROOT/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  . "$ROOT/.env"
  set +a
fi

DB_USER="${POSTGRES_USER:-3essas}"
DB_NAME="${POSTGRES_DB:-3essas}"
OUT="$ROOT/database/init/01-dump.sql"

echo "→ Starting the database service…"
docker compose up -d db

echo "→ Waiting for PostgreSQL to become healthy…"
container_id="$(docker compose ps -q db)"
until [ "$(docker inspect -f '{{.State.Health.Status}}' "$container_id" 2>/dev/null)" = "healthy" ]; do
  sleep 1
done

echo "→ Dumping '$DB_NAME' as '$DB_USER' → ${OUT#"$ROOT/"}"
# --no-owner/--no-privileges keep the dump portable (no role/ACL references).
# The sed strips psql 18's \restrict/\unrestrict guard so older clients can load it too.
docker compose exec -T db pg_dump \
  --username "$DB_USER" \
  --dbname "$DB_NAME" \
  --no-owner --no-privileges \
  | sed -E '/^\\(un)?restrict /d' \
  > "$OUT"

echo "✓ Wrote ${OUT#"$ROOT/"} ($(wc -l < "$OUT") lines)."
