# Grail Billing

Portfolio project: https://cogniptyzior.github.io/

`grail-billing` is a pedagogical yet production-oriented billing API built with
Node.js, Express, TypeScript, MongoDB and Mongoose.

The project demonstrates:

- Hexagonal architecture.
- Pragmatic DDD.
- Bounded contexts.
- Command / Query separation.
- MongoDB indexes and atomic counters.
- Bearer JWT authentication with seeded admin/demo users.
- In-memory rate limiting for the single-process demo API.
- Structured JSON logs, readiness checks and admin-only runtime metrics.
- Swagger UI.
- Zod validation.
- Vitest, Supertest and MongoDB integration tests.
- Docker and Windows 11 PowerShell scripts.

## Main ports

| Component   |    Port |
| ----------- | ------: |
| Express API |  `6001` |
| MongoDB     | `27017` |
| Node debug  |  `9229` |

## Quick start

```powershell
copy .env.example .env
npm install
npm run dev
```

On Windows, use the `.cmd` wrappers under `scripts/windows/` when PowerShell
blocks `.ps1` execution. They apply a process-scoped execution policy bypass for
the current shell.

Swagger UI is available at:

```txt
http://localhost:6001/api/docs
```

Use `POST /api/auth/token` from Swagger or an HTTP client to obtain a Bearer
token before calling protected `/api/*` endpoints. The local seed creates
`admin` and `demo` users from `.env` values.

At API startup, the server connects to MongoDB and synchronizes indexes. Local
development does not reset demo data automatically by default; use
`npm run db:seed` when you want to reset it. When `DEMO_RESET_ENABLED=true`,
the server also resets demo data from `.env`, invalidates previously issued
Bearer tokens, and schedules the same reset every day at
`DEMO_RESET_DAILY_TIME`, which defaults to `23:50`.

VS Code REST Client requests are available under `http/`. Each `.http` file is
autonomous: it first requests the token it needs, then reuses the named response
inside the same file with REST Client request variables.

The same HTTP scenarios can be checked automatically without starting the API
server:

```powershell
npm run test:http
```

This command starts the Express app in-process with Supertest, runs migration
and seed on a temporary MongoDB database named
`grail-billing-http-smoke-<runId>`, executes all `.http` flows, then drops that
temporary database. It still requires MongoDB to be reachable locally.

Health check:

```txt
http://localhost:6001/health
```

Readiness and metrics:

```txt
http://localhost:6001/ready
http://localhost:6001/api/metrics
```

`/health` and `/ready` are public infrastructure endpoints. `/api/metrics`
requires an admin Bearer token and returns volatile in-memory metrics for the
current API process.

## Tests

```powershell
npm run test:unit
$env:MONGODB_URI_TEST="mongodb://localhost:27017/grail-billing-test"
npm run test:integration
npm run test:functional
npm run test:http
npm run test:coverage
```

`test:http` reads auth usernames and passwords from `.env`, like the runtime
application. To force a specific disposable database URI, set
`HTTP_SMOKE_MONGODB_URI` before running it.

## Static API Reference

Generate the read-only portfolio API reference:

```powershell
npm run docs:api
```

The export is written to:

```txt
docs-export/grail-billing-api/
```

It contains English and French static pages, a generated OpenAPI document for
each language, and shared CSS/JS assets. The runtime Swagger/OpenAPI files are
not modified; the exported OpenAPI documents are enriched copies generated from
the same source. The directory is portable and can be copied into a portfolio
repository. Redoc is loaded from a pinned CDN version.

When the API is running, the same reference is also exposed publicly over HTTP:

```txt
http://localhost:6001/api/reference/fr/
http://localhost:6001/api/reference/en/
```

`/api/reference` redirects to the French page. Serving the reference through
HTTP avoids browser restrictions that can affect direct `file://` previews.
The Docker image generates and embeds this export during build.

## Docker

MongoDB and the API are intentionally separated and exposed on localhost.
The demo is designed for a single API process; in-memory rate limiting is not
shared across multiple API containers.

The API container binds to `127.0.0.1:6001`, and the MongoDB container binds to
`127.0.0.1:27017`. On a VPS, expose the API publicly through a reverse proxy
listening on 80/443 rather than by publishing the API container on every
interface. MongoDB remains private to localhost or the Docker network.

```powershell
scripts/windows/Start-Mongo.cmd
scripts/windows/Start-Api.cmd
```

`Start-Api.cmd` also includes the MongoDB compose file so the API container can
reach MongoDB through the internal `mongo` service name. Docker Compose enables
the demo reset explicitly. MongoDB has a Compose healthcheck, and the API also
retries Mongo connection at boot through `MONGO_CONNECT_RETRIES` and
`MONGO_CONNECT_RETRY_DELAY_MS`. The startup scripts run Compose in detached mode
and return the shell. Docker logs use the `json-file` driver with rotation
(`10m` per file, `3` files per container) so container logs cannot grow
indefinitely. This does not affect MongoDB data stored in `.mongo-data`.
The API container healthcheck calls `/ready`, so Docker reports the container as
healthy only after MongoDB connectivity and application bootstrap are complete.

Follow logs with:

```powershell
docker compose -f docker-compose.mongo.yml -f docker-compose.api.yml logs -f
```

Debug deployed API:

```powershell
scripts/windows/Start-Api-Debug.cmd
```

Then attach VS Code with `Attach API Docker`.

## MongoDB standalone note

Local Docker runs MongoDB as a standalone instance. MongoDB transactions require
a replica set, so the transaction adapter falls back to non-transactional
execution for local demo usability. This keeps the API simple to run, but
payment insertion and invoice payment-status updates are not atomic in that
mode. A replica set deployment uses real Mongoose transactions.
