# init
Purpose:
- SQL initialization scripts executed automatically by the Postgres container.
- Ideal for creating schemas, seed data, and extension setup required during bootstrapping.

How to run/test:
- Place `*.sql` files here; they run in alphabetical order on container start.
- Use `docker compose up --build` from the parent folder to reapply fresh seeds.

Next steps:
- Add migration files per release and document rollback strategy.
- Introduce lightweight data fixtures for integration tests.
