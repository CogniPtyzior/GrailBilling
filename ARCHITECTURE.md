# Architecture

## Goal

The goal is to provide a clean billing API using a strict hexagonal structure
while staying pragmatic enough for an Express and MongoDB project.

## Layers

Each bounded context follows this shape:

```txt
domain/
application/
infrastructure/
presentation/
```

### Domain

The domain layer owns entities, value objects, domain services, domain errors
and repository ports when the port belongs to aggregate persistence.

It must not import Express, Mongoose, Zod or Swagger.

### Application

The application layer owns use cases, commands, queries, read models and ports
needed to orchestrate business operations.

It depends on domain abstractions, never on infrastructure implementations.

### Infrastructure

The infrastructure layer owns Mongoose schemas, repositories, mappers,
reference generators, transaction adapters and external providers.

It adapts technical details to application or domain ports.

### Presentation

The presentation layer owns controllers, routes, request schemas and OpenAPI
files. Controllers are thin and only map HTTP to use cases.

## Bounded contexts

The project is organized around these bounded contexts:

- `billing`: invoices, invoice lines, payments, credit notes and references.
- `customers`: customers, contacts and billing addresses.
- `catalog`: products and prices.
- `companies`: issuing companies and legal information.
- `reference-data`: tax rates, countries and currencies.
- `auth`: API users, password hashes, JWT token issuance and admin-only user management.

Billing remains the deepest context because it owns the invoice lifecycle and
payment rules. Supporting contexts are intentionally simple, but they are real
bounded contexts with their own persistence, use cases, HTTP adapters and
OpenAPI paths.

## Command / Query split

Commands manipulate domain aggregates:

```txt
CreateInvoiceDraftUseCase
FinalizeInvoiceUseCase
RegisterPaymentUseCase
```

Queries return read models:

```txt
GetInvoiceUseCase -> InvoiceDetailsReadModel
```

This avoids forcing API reads to expose domain entities.

## Snapshots

Draft invoices store editable business data and identifiers.
Issued invoices store immutable snapshots:

```txt
customerSnapshot
companySnapshot
legalSnapshot
```

The snapshots are created during finalization by provider ports implemented in
Billing infrastructure. Those providers read the Customers and Companies
collections and return snapshot value objects. This freezes the historical truth
of the invoice while IDs preserve the link to living customer/company records.

## MongoDB strategy

Mongoose is used as the ODM. Domain objects are mapped through explicit mappers.
Mongoose documents never leak into the domain or application layers.

Important indexes include:

- unique `companyId + reference` for issued invoices,
- `companyId + status + deletedAt`,
- `companyId + paymentStatus + deletedAt`,
- `companyId + customerId + deletedAt`,
- `invoiceId + status` for payments,
- `companyId + year + type` for reference counters.
- simple lookup indexes for companies, customers, products and tax rates.
- unique usernames and role/active lookup for API users.

## Reference generation

Invoice references are generated with an atomic MongoDB counter using
`findOneAndUpdate` and `$inc`.

This prevents duplicate references when multiple invoices are finalized at the
same time.

Finalization persists with a conditional write: an invoice is issued only if the
stored document is still `draft`. Repeating `finalize` on an already issued
invoice is treated as idempotent and returns success at the HTTP boundary.

## Transactions

The application defines a `TransactionManagerPort`. Infrastructure implements it
with Mongoose sessions. Use cases can request atomicity without importing
Mongoose.

Local Docker uses MongoDB standalone. Standalone MongoDB does not support
transactions, so the adapter detects that error and falls back to executing the
callback without a session. This is deliberate for the demo: the API remains
easy to run, while replica-set deployments still get atomic writes.

The fallback means `RegisterPaymentUseCase` can persist a payment and then fail
before the invoice payment status is saved. In demo mode, `payments` remains the
source of truth and the status can be recalculated from persisted payments. Do
not treat the standalone fallback as production-grade atomicity.

## HTTP security

All business APIs under `/api/*` require a Bearer JWT except
`POST /api/auth/token` and Swagger UI. Tokens are issued by the Auth context and
expire after the configured TTL. The middleware validates the token and reloads
the user from MongoDB on each protected request, so disabling a user takes
effect immediately.

Admin-only user management is protected against operational lock-out:

- an admin cannot deactivate its own account,
- an admin cannot remove its own admin role,
- updates cannot leave the system without an active admin.

Rate limiting is intentionally in-memory and scoped to the single-process demo
API. It is not shared across multiple API containers.

## Observability

Observability is kept at the infrastructure boundary. Bounded contexts do not
import Pino, Express observability middleware or metrics implementations.

The API exposes:

- `GET /health`: public liveness check for the HTTP process.
- `GET /ready`: public readiness check for MongoDB connectivity and bootstrap completion.
- `GET /api/metrics`: admin-only snapshot of volatile in-memory runtime metrics.

Each request receives an `X-Request-Id`. Incoming values are propagated, missing
values are generated, and error responses include the same `requestId` for log
correlation.

Logs are structured JSON through a small logger facade backed by Pino. Runtime
metrics are intentionally in-memory only: they are reset on process restart and
are not shared across multiple API instances. This matches the single-process
demo constraints and avoids introducing a metrics database or Prometheus stack.

## Docker operations

Compose keeps the API and MongoDB containers bound to localhost by default. The
API and debug startup scripts run Compose in detached mode so the terminal is
released after startup.

The API container healthcheck calls `/ready`, after MongoDB itself is healthy.
This makes Docker report the API as healthy only after the application bootstrap
has completed.

Container logs use Docker's `json-file` driver with bounded rotation:

```txt
max-size = 10m
max-file = 3
```

This limits Docker-managed log files per container. It does not rotate or delete
MongoDB data, which is persisted separately through the `.mongo-data` bind mount.

## Testing strategy

- Unit tests: pure domain rules and policies.
- Integration tests: Mongoose repositories, mappers and indexes.
- Functional tests: Express routes, validation and JSON responses.

## Rules

- Domain does not depend on frameworks.
- Controllers do not contain business logic.
- Repositories do not assemble API responses.
- Mappers do not call services.
- Application use cases depend on ports.
- Infrastructure implements ports.
- `app/container` is the composition root.
