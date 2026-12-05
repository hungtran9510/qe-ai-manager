# postgres
Purpose:
- Local PostgreSQL 16 instance for development, seeded with trading schemas and data.
- Mirrors production schema to simplify integration testing.

How to run/test:
- `docker compose up -d` to start the database (see `docker-compose.yml`).
- Run migrations or seeds by placing SQL files in `init/`.

Next steps:
- Add migration tooling (Flyway or Liquibase) for schema evolution.
- Provide a teardown/backup guide for maintaining local datasets.
