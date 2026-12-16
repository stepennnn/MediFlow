# MediFlow Docker deployment

This Compose setup runs MySQL 8, Laravel on PHP-FPM, and the built React app on Nginx. Nginx serves the frontend and forwards same-origin `/api` requests to Laravel over the private Compose network. MySQL data is kept in the named volume `mediflow_db_data`.

## First start

1. Copy `.env.example` to `.env` at the repository root. Replace the database password placeholders with separate, strong random values. Do not commit `.env` or paste its values into logs or issue reports.
2. Generate an application key from the backend directory with `php artisan key:generate --show`, then place the returned value in the root `.env` as `APP_KEY`.
3. Build and start the services with `docker compose up --build -d`.
4. Check service health with `docker compose ps`. The database must become healthy before migrations run; the frontend starts after PHP-FPM is healthy.
5. Open <http://localhost:8080>. The API health endpoint is <http://localhost:8080/api/hello>.

The database port is bound only to `127.0.0.1:3307` for optional local database tools. The frontend is exposed on port 8080. Containers use `unless-stopped` restart policies.

## Stop, restart, and persistence

- Stop the stack without deleting data: `docker compose down`.
- Start it again: `docker compose up -d`.
- Rebuild after Dockerfile or application changes: `docker compose up --build -d`.
- The MySQL named volume survives container recreation and ordinary shutdown. **Do not** run `docker compose down -v` unless you intend to permanently delete the database volume.

Migrations run automatically when the backend starts. Demo data is not seeded automatically. For local evaluation only, run `docker compose exec backend php artisan db:seed --force` after startup. Review the seed data and replace/remove default demo accounts before exposing an environment; do not use demo credentials in production.

## Configuration and secrets

Compose reads required `APP_KEY`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, and `MYSQL_ROOT_PASSWORD` from the untracked root `.env` file. `APP_URL` defaults to `http://localhost:8080`. `.dockerignore` excludes environment files from both image build contexts. Frontend API traffic uses `/api` on the same origin, so no host-specific backend URL or CORS setup is needed.

Use a secret manager or deployment platform secret store outside local development. Do not put real passwords, Laravel keys, or production secrets in `.env.example`, Dockerfiles, Compose files, source control, or build arguments.

## Verification performed

- Both images built successfully and Compose configuration validation passed.
- MySQL and PHP-FPM reported healthy; all Laravel migrations completed.
- Nginx configuration validated. The frontend and proxied `/api/hello` both returned HTTP 200.
- A temporary database marker survived a MySQL restart and a full `docker compose down` / `docker compose up -d --wait` cycle. The marker was removed after the check; the named volume and migrated application database were retained.

The Docker test reused an existing local MySQL volume from the earlier Compose setup. Its MySQL root account was updated to match the new ignored local `.env`, and a separate application account was provisioned. The existing volume was not deleted. On a clean machine, the official MySQL image initializes the configured database and app user from `.env` automatically.
