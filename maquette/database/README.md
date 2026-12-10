# Pre-generated data dump
#
# `01-dump.sql` in this folder is a ready-to-use PostgreSQL dump (schema +
# seed/generated demo data). On a fresh database volume, Docker's Postgres
# image restores every `*.sql` file in `/docker-entrypoint-initdb.d`
# automatically — so `docker compose up` gives new users a fully populated app
# with no extra steps.
#
# Files here are mounted read-only into the database container by
# `docker-compose.yml`.
