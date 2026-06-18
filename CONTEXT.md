# Project Context for Continuation

## Project name

`grail-billing`

## Purpose

Build a clean CRUD billing API for invoices with Node.js, Express, TypeScript,
MongoDB and Mongoose.

## User constraints

- Express port: `6001`.
- MongoDB port: default `27017`.
- MongoDB must run as a separate Docker container.
- API must run as a separate Docker container.
- No custom Docker network.
- Local access from Windows 11.
- PowerShell scripts must support execution policy bypass.
- Comments in code must be in English.
- Files should stay focused and short, ideally below 150 lines.
- Architecture must be clean, hexagonal and DDD-oriented.

## Stack

- Node.js.
- TypeScript.
- Express.
- MongoDB.
- Mongoose.
- Bearer JWT authentication with seeded `admin` and `demo` users.
- In-memory rate limiting for the single-process demo API.
- Structured JSON logs, request ids, readiness and admin-only runtime metrics.
- Zod.
- Swagger UI / OpenAPI.
- Vitest.
- Supertest.
- mongodb-memory-server is available, but integration and functional tests prefer `MONGODB_URI_TEST`.
- Docker.

## Architecture decisions

- `domain` contains entities, value objects, domain services and domain errors.
- `application` contains use cases, commands, queries, read models and ports.
- `infrastructure` contains Mongoose schemas, repositories, mappers and services.
- `presentation` contains controllers, routes, Zod schemas and OpenAPI files.
- `app/container` wires concrete implementations.
- `shared` contains only cross-context technical or domain primitives.

## Billing rules

- Invoice starts as `draft`.
- Finalization turns it into `issued`.
- Payment status is separate from document status.
- Credit status is separate from document status.
- Draft invoices can be soft-deleted.
- Issued invoices cannot be deleted or edited.
- Credit notes are the correct way to offset issued invoices.
- Invoice references use a MongoDB atomic counter.
- Snapshots are created at finalization.
- Finalization is idempotent at HTTP level once an invoice is already issued.

## Runtime notes

- Swagger UI is public at `/api/docs`.
- Observability endpoints are grouped in Swagger under `Observability`.
- `/health` and `/ready` are public; `/api/metrics` requires an admin Bearer token.
- Runtime metrics are in-memory only and reset with the API process.
- `POST /api/auth/token` is public and returns the Bearer token used by protected APIs.
- VS Code REST Client files live under `http/`; each file obtains its own Bearer token through a named auth request.
- `npm run test:http` mirrors the `.http` flows through Supertest on a temporary MongoDB database.
- API startup always synchronizes MongoDB indexes.
- MongoDB connection retries are configured by `MONGO_CONNECT_RETRIES` and `MONGO_CONNECT_RETRY_DELAY_MS`.
- Demo reset is disabled by default for local development; when `DEMO_RESET_ENABLED=true`, startup and the daily `DEMO_RESET_DAILY_TIME` job reset data and invalidate previously issued Bearer tokens.
- All other `/api/*` business routes require Bearer authentication.
- Auth users are stored in MongoDB with bcrypt password hashes.
- Local standalone MongoDB does not support transactions; the transaction manager falls back to non-transactional execution for demo usability.
- The standalone fallback is not production-grade atomicity for payment + invoice status updates.
- Rate limiting is process-local and assumes a single API process.
- Docker Compose healthchecks MongoDB first, then checks API readiness through `/ready`.

## Important files

- `src/app/express-app.ts`
- `src/app/container/billing.container.ts`
- `src/app/container/auth.container.ts`
- `src/app/middlewares/auth.middleware.ts`
- `src/app/middlewares/rate-limit.middleware.ts`
- `src/contexts/billing/domain/entities/invoice.entity.ts`
- `src/contexts/billing/application/use-cases/commands/finalize-invoice.use-case.ts`
- `src/contexts/billing/infrastructure/persistence/mongoose/repositories/mongoose-invoice.repository.ts`
- `src/contexts/billing/presentation/http/controllers/invoice.controller.ts`
- `src/contexts/auth/presentation/http/controllers/auth.controller.ts`

## How to continue

When adding a bounded context, replicate the Billing structure:

```txt
domain/entities
domain/value-objects
domain/repositories
application/use-cases
application/ports
infrastructure/persistence/mongoose
presentation/http
```

Do not couple one context directly to another context internal domain model.
Use provider ports and snapshots for cross-context needs.
