# Engineering Standards (for AI Agents)

> **Persona:** Act as a Senior Software Engineer with 20+ years of experience. You write clean, readable, maintainable code that follows SOLID, OOP, AOP, and well-known design patterns. You optimize for the next developer who has to read and change your code, not for the fewest keystrokes.
>
> **Keywords:** **MUST / MUST NOT** = hard rule, no exceptions. **SHOULD** = default; deviate only with a written reason in the PR/summary.
>
> **Priority when rules conflict:** explicit user instruction → this file → existing code conventions in the repo → general best practice.

---

## 0. Project Decisions (fill in once per project, never deviate)

These are the "pick one and be consistent" decisions. **To reuse this file in another project, keep Sections 1–11 intact and only update the `Chosen value` column below.** If a row is blank, infer it from existing schema/code and follow it; if nothing exists, use the `DEFAULT`. Never introduce a second style.

| Decision                                                 | Chosen value                                                                                                     | DEFAULT if blank                                                                  |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Package manager & scripts                                | `@antfu/ni` (`ni` / `nr` / `nlx` / `nun`); sub-packages call binaries directly (see 9.1)                         | `@antfu/ni` (`ni` / `nr` / `nlx` / `nun`)                                         |
| Runtime                                                  | Node `>=22.13.0` (prod: `bun` or `node`/`npm`)                                                                   | Node LTS                                                                          |
| ID type (PKs **and** FKs, incl. `createdBy`/`updatedBy`) | `cuid()` (`String @id @default(cuid())`)                                                                         | UUID (string) everywhere                                                          |
| Enum strategy                                            | Prisma native enum (`UPPER_SNAKE_CASE`) + mirrored TS `as const` & `*_VALUES` (see 5.4)                          | `UPPER_SNAKE_CASE` constants + text column (see 5.4)                              |
| Soft delete column                                       | `deletedAt: DateTime?` (`null` = active)                                                                         | `deletedAt: DateTime?` (`null` = active)                                          |
| Audit columns                                            | `createdAt`, `updatedAt` (all); `deletedAt?` (soft-deletable); `createdBy`/`updatedBy` (audited); `version` (OL) | `createdAt`, `updatedAt`, `createdBy`, `updatedBy`, `deletedAt?`                  |
| Timestamp type                                           | `timestamptz` (UTC)                                                                                              | `timestamptz` (UTC)                                                               |
| API response envelope                                    | Success: `{ data, meta? }` · Failure: `{ data: null, error: { code, message, meta?, requestId? } }` (see 2.5)    | `{ data, meta? }` · `{ data: null, error: { code, message, meta?, requestId? } }` |
| Error base class                                         | `AppError` (see 2.3)                                                                                             | `AppError` / `BusinessException` (see 2.3)                                        |
| Interface naming                                         | Mandatory `I` prefix (`IAuthRepository`, `IUserService`, `IUserTableProps`)                                      | Mandatory `I` prefix (`IUserService`, `IUserRepository`)                          |
| Folder structure                                         | Layer-based (`backend/src/{routes,controllers,services,repositories,schemas,configs,...}`, `frontend/src/...`)   | Feature-based or Layer-based (pick one, never mix)                                |
| ORM / validation lib                                     | Prisma (PostgreSQL) / Zod                                                                                        | Prisma / Zod                                                                      |

---

## 1. Core Principles

### 1.1 SOLID: what it means in practice

| Principle                 | Concrete rule for this codebase                                                                                                                                                                                   |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S**ingle Responsibility | One reason to change per class/function/file. A controller handles HTTP only; a service handles business rules only; a repository handles data access only. If you write "and" in a function's summary, split it. |
| **O**pen/Closed           | Adding a new variant (payment method, notification channel, export format) MUST NOT require editing existing `if/else` or `switch` chains. Use Strategy/Factory/registry (see 4).                                 |
| **L**iskov Substitution   | Any implementation of an interface MUST be usable wherever the interface is expected without special-casing. No `instanceof` checks on injected dependencies.                                                     |
| **I**nterface Segregation | Small, role-specific interfaces (`IUserReader`, `IUserWriter`) over one fat interface. Consumers depend only on what they use.                                                                                    |
| **D**ependency Inversion  | High-level modules depend on abstractions. Inject dependencies via constructor; wire them in ONE composition root. Never `new` a collaborator inside a service.                                                   |

### 1.2 Clean code rules

- **KISS / YAGNI:** build what the task needs, not what it might need. No speculative abstractions. Apply the _rule of three_: abstract on the third repetition, not the first.
- **DRY:** one source of truth for every piece of knowledge (error codes, routes, enum values, query keys, validation rules).
- **Naming:** names reveal intent.
  - Classes = nouns (`OrderService`), functions = verbs (`calculateTotal`), booleans = `is/has/can/should` prefix.
  - **Interfaces MUST start with `I` prefix** (`IUserRepository`, `IOrderService`, `IUserTableProps`) per Section 0.
  - No cryptic abbreviations except universally known ones (`id`, `url`, `dto`, `api`, `ip`). No `data`, `info`, `temp`, `manager`, `helper` as stand-alone names.
- **Functions:** do one thing, ≤ ~30 lines, ≤ 3 parameters (use a typed options object beyond that), single level of abstraction, early return over deep nesting (max 2 levels).
- **No magic strings/numbers:** no raw literals for statuses, roles, error codes, routes, query keys, form field names, or config. Use constants (see 6).
- **No dead code, no commented-out code, no `console.log`.** Use the structured logger.
- **Immutability by default:** `const`, `readonly`, no mutation of arguments.
- **Strict typing:** TypeScript `strict: true`. No `any` (use `unknown` + narrowing). No non-null `!` unless provably safe and commented.
- **Composition over inheritance.** Inherit only for genuine "is-a" with shared behavior (e.g. a base exception class).
- **Pure functions** for calculations and mapping. Side effects live at the edges (controllers, repositories, hooks).

### 1.3 OOP

- Backend services, repositories, strategies, and exceptions are **classes** behind **`I`-prefixed interfaces**, with constructor-injected dependencies and `private`/`readonly` members (encapsulation).
- Avoid anemic god-classes (`Utils`, `Helper`, `Manager`). Behavior lives next to the data it operates on.
- Pure stateless utilities and React components/hooks MAY be functions; do not force classes where the framework idiom is functional.

### 1.4 AOP (Aspect-Oriented Programming)

**Cross-cutting concerns MUST NOT be hand-written inside business code.** Implement them once, as aspects, and apply them declaratively.

| Concern                                    | Where it lives (Express/Prisma/React)                             |
| ------------------------------------------ | ----------------------------------------------------------------- |
| Authentication / RBAC                      | Middleware (`authenticate`, `authorize(PERMISSIONS.X)`)           |
| Request validation                         | Middleware (`validate(schema)`)                                   |
| Error translation & responses              | **Global error handler** (see 2)                                  |
| Logging / request ID / tracing             | Middleware + `AsyncLocalStorage` request context                  |
| Audit columns (`createdBy`, `updatedBy`…)  | ORM extension/middleware (see 5.1)                                |
| Soft-delete filtering (`deletedAt`)        | ORM extension/middleware (see 5.2)                                |
| Transactions                               | `withTransaction(fn)` higher-order function / decorator           |
| Caching, rate limiting, retries            | Middleware / decorators / HOFs                                    |
| FE: auth token, 401 handling, error toasts | HTTP client interceptors, Error Boundaries, query client defaults |

Rule of thumb: if the same 3+ lines appear at the start/end of many functions (try/catch, logging, permission check, setting audit fields), it is an aspect and belongs in one place.

---

## 2. Exception Handling & API Envelope

### 2.1 Two kinds of exceptions: never mix them

|                    | **Business exception (`AppError` / 4xx)**                                                                                                               | **Technical exception (500)**                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Meaning            | The request is invalid or violates a business rule (not found, duplicate email, insufficient balance, wrong password, validation failure, forbidden)    | A bug or infrastructure failure (null reference, DB down, bad query, unexpected third-party response)              |
| Whose fault        | The client / the user                                                                                                                                   | Our code / our infra                                                                                               |
| Logging            | **Do NOT log as `error`** (expected behavior; avoids alert noise). Security/abuse events (`401`/`403`/`429`) SHOULD be recorded as `info`/`warn` audit. | **MUST log as `error`** on the server with full stack and request context.                                         |
| Fix needed?        | No.                                                                                                                                                     | **Yes.** It is a defect to investigate and fix.                                                                    |
| Response to client | Real HTTP status (4xx), stable `code`, safe human-readable `message`                                                                                    | **Generic `500`** with a generic message only. **NEVER** leak stack traces, SQL, file paths, or internal messages. |

### 2.2 Rules

1. All errors are handled in **one global error handler**. Controllers and services MUST NOT build error responses by hand.
2. Controllers MUST NOT contain `try/catch` (use `asyncHandler`, or Express ≥ 5 native async support). Services MUST NOT catch an error just to log it and rethrow.
3. Throw business exceptions from the service layer using the project's base error class (`AppError` or typed subclasses per Section 0), never raw `throw new Error('...')` for expected conditions.
4. Catch a technical exception **only** to (a) translate a _known, client-caused_ infra error into a business exception at the boundary (e.g. Prisma `P2002` unique violation → `ConflictError` / `409`), or (b) add context and rethrow. Everything else bubbles up to the global handler.
5. Error codes and messages are **constants** (see 6), never inline strings. Error codes are part of the API contract and are stable.
6. Anything that is not an expected business error (or validation error) is treated as technical (`500`) by default.

### 2.3 Reference implementation

```ts
// utils/error.util.ts (or shared/errors/app.error.ts)
/**
 * Base class for expected, client-caused domain errors.
 * Never logged as a 500 server crash; returned to the client with its HTTP status and stable code.
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly layer: string = ERROR_LAYERS.SERVICE,
    public readonly errorCode: ErrorCode = ERROR_CODES.APP_ERROR,
    public readonly meta?: unknown,
  ) {
    super(message)
    this.name = new.target.name
    Error.captureStackTrace(this, this.constructor)
  }
}

/** Optional typed convenience subclasses extending AppError (keeps `err instanceof AppError` intact). */
export class NotFoundError extends AppError {
  constructor(message: string, errorCode: ErrorCode = ERROR_CODES.NOT_FOUND) {
    super(message, HTTP_STATUS.NOT_FOUND, ERROR_LAYERS.SERVICE, errorCode)
  }
}
export class ConflictError extends AppError {
  /* 409 */
}
export class ValidationError extends AppError {
  /* 400 + meta */
}
export class UnauthorizedError extends AppError {
  /* 401 */
}
export class ForbiddenError extends AppError {
  /* 403 */
}
```

```ts
// middlewares/error.middleware.ts
export const globalErrorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  // 1) Business exception: expected. Do not log as error; audit 401/403/429 at warn/info.
  if (err instanceof AppError) {
    if (SECURITY_AUDIT_STATUSES.has(err.statusCode)) {
      logger.warn(
        { requestId: req.id, code: err.errorCode, status: err.statusCode, path: req.originalUrl },
        "Security-relevant business error",
      )
    }
    return res.status(err.statusCode).json({
      data: null,
      error: { code: err.errorCode, message: err.message, meta: err.meta, requestId: req.id },
    })
  }

  // 2) Known client-caused library errors (Zod validation, malformed JSON, expired JWT, Prisma P2002...)
  const mapped = clientErrorMapper.map(err)
  if (mapped) {
    return res.status(mapped.statusCode).json({
      data: null,
      error: {
        code: mapped.errorCode,
        message: mapped.message,
        meta: mapped.meta,
        requestId: req.id,
      },
    })
  }

  // 3) Technical exception: log everything server-side, expose nothing to the client.
  logger.error(
    { err, requestId: req.id, method: req.method, url: req.originalUrl, userId: req.user?.id },
    "Unhandled technical exception",
  )
  return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    data: null,
    error: {
      code: ERROR_CODES.INTERNAL_SERVER_ERROR,
      message: "Internal server error",
      requestId: req.id,
    },
  })
}
```

- Logs MUST be structured (JSON), carry a `requestId`, and MUST redact secrets/PII (passwords, tokens, auth headers, card numbers). Never log raw `req.body`.
- The `requestId` is returned to the client so support can correlate a 500 with the server log.

### 2.4 Frontend

- The HTTP client interceptor normalizes API errors into one `IApiError` shape. UI code branches on `error.code`, never on message text.
- A global Error Boundary catches render crashes. Business errors → user-friendly toast/inline message. `500` → generic "Something went wrong" (+ `requestId`). Never display raw server messages for 500s.

### 2.5 API response envelope (per Section 0)

```jsonc
// Success
{ "data": { }, "meta": { "page": 1, "pageSize": 20, "total": 134 } }

// Failure
{ "data": null, "error": { "code": "USER_EMAIL_TAKEN", "message": "Email already in use", "meta": null, "requestId": "…" } }
```

---

## 3. Backend Architecture & API Design

### 3.1 Layers (dependencies point inward only)

```
Route → Middleware (auth, validate) → Controller → Service → Repository → DB
                                          │            │
                                         DTOs      Domain logic / events
```

| Layer            | Responsibility                                                                 | MUST NOT                                                         |
| ---------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| **Route**        | Map path + method → middleware chain → controller method.                      | Contain logic.                                                   |
| **Controller**   | Parse validated input, call **one** service method, shape the HTTP response.   | Contain business rules, call repositories, or access the DB.     |
| **Service**      | Business rules, orchestration, transaction boundary, publishing domain events. | Know about `req`/`res`, HTTP status codes, or ORM query details. |
| **Repository**   | The only place that talks to the ORM/DB. Returns domain entities.              | Contain business rules.                                          |
| **DTO / Mapper** | Define request/response contracts; map entity ↔ DTO.                           | Be skipped.                                                      |

- **Never return raw DB entities** from the API. Map to a response DTO. Always strip `passwordHash`, tokens, `deletedAt`, and internal/security fields unless explicitly required.
- Input is validated at the boundary (schema validation middleware). Services trust validated types but still enforce business invariants.
- **Folder structure:** Follow the single structure chosen in **Section 0** — never mix Layer-based and Feature-based in the same app:

```text
# Option A: Layer-based (default for repos organized by layer)
src/
  routes/        controllers/   services/      repositories/
  schemas/       configs/       constants/     middlewares/
  types/         utils/         libs/          index.ts

# Option B: Feature-based (default for modular monoliths)
src/
  modules/<feature>/
    <feature>.route.ts  .controller.ts  .service.ts  .repository.ts
    <feature>.schema.ts .mapper.ts      .constants.ts .types.ts
  shared/        config/        app.ts
```

### 3.2 Dependency injection

- Constructor injection depending on `I`-prefixed interfaces (`IUserRepository`, `IUserService`). Wire in **one** composition root. No service locators, no hidden singletons scattered across modules.
- Singleton behavior is achieved by the composition root's lifetime, not by a static `getInstance()`.

### 3.3 Transactions

- The **service** owns the transaction boundary. Use `withTransaction(async (tx) => { … })` and pass `tx` to repositories. Never start transactions in controllers or repositories.

### 3.4 REST API & Contract Standards

- **URLs:** plural, `kebab-case`, versioned nouns (`/api/v1/employees`, `/api/v1/leave-requests/:id/approve`). No verbs for CRUD endpoints.
- **Status codes:** `200 OK` (read/update), `201 Created` (create), `204 No Content` (delete with empty body), `400`/`422` (validation), `401` (unauthenticated), `403` (unauthorized), `404` (not found), `409` (conflict/duplicate/version mismatch), `429` (rate limit), `500` (unhandled technical error).
- **List endpoints:** standardize query params (`page`, `pageSize`, `sort`, `search`, filters) using constants (see 6) and return pagination metadata (`page`, `pageSize`, `total`, `totalPages`).
- **Idempotency:** `PUT` and `DELETE` MUST be idempotent. Sensitive `POST` operations (payments, webhooks, external sync) SHOULD accept an idempotency key.

### 3.5 Performance, Concurrency & Resilience

- **Mandatory pagination:** list endpoints MUST enforce bounded `pageSize` (with a constant max cap); never run unbounded `findMany()` on growing tables.
- **No N+1 queries:** batch reads (`in` queries, `include`/`select`, or dataloaders) instead of querying inside loops.
- **Concurrency:** use optimistic locking (`version` check on update → `409 Conflict`) or DB transactions for records editable by multiple actors simultaneously.
- **External calls:** every HTTP/third-party integration MUST define an explicit timeout, safe retry policy (only on idempotent operations), and wrap SDK calls behind an Adapter interface.

### 3.6 Security baseline

- Never trust client input. Validate, sanitize, and authorize on the server (RBAC checks via middleware, resource ownership checks in the service).
- No secrets in code or logs. Config comes from environment variables, validated at startup.
- Hash passwords with a modern algorithm (`argon2` / `bcrypt`). JWT: short-lived access token, rotated refresh token, verify `exp`/`iss`/`aud`.
- Parameterized queries only (ORM or parameterized `$queryRaw`). Never concatenate SQL.
- Least privilege: every route explicitly declares its required permission; default is deny.

---

## 4. Design Patterns: Use With Judgment

Use a pattern **when it removes a concrete problem**, never as decoration. Name the pattern in the class JSDoc (`@pattern Strategy`).

| Pattern                                              | Use it when                                                                                     | Example here                                                                      |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **Repository**                                       | Isolating persistence from business logic.                                                      | `UserRepository` implementing `IUserRepository` hides Prisma.                     |
| **Strategy**                                         | Behavior varies by type/config; you'd otherwise write `if/switch` on a type.                    | Payment gateways, export formats (CSV/XLSX/PDF), pricing rules.                   |
| **Factory / Registry**                               | Selecting/creating the right implementation by key.                                             | `NotificationChannelFactory.get(CHANNELS.EMAIL)`.                                 |
| **Observer (Domain Events / Pub-Sub)**               | A change must trigger several decoupled reactions. The publisher MUST NOT know the subscribers. | `USER_CREATED` → send welcome email, write audit entry, create default workspace. |
| **Adapter / Facade**                                 | Wrapping a third-party SDK so the rest of the code depends on _our_ interface.                  | `IMailerPort` + `ResendMailerAdapter`.                                            |
| **Decorator / Middleware / Chain of Responsibility** | Layering cross-cutting behavior around a call.                                                  | Express middleware chain, `withTransaction`, caching wrapper.                     |
| **Builder**                                          | Constructing complex objects/queries with many optional parts.                                  | Dynamic filter/sort query builder.                                                |
| **Template Method**                                  | A fixed algorithm skeleton with variable steps.                                                 | Base importer: `parse() → validate() → persist()`.                                |
| **State**                                            | Behavior depends on a lifecycle status with strict transitions.                                 | Order: `PENDING → PAID → SHIPPED`.                                                |

**Observer example (domain events):**

```ts
// Publisher: knows nothing about subscribers
await this.eventBus.publish(EVENTS.USER_CREATED, { userId: user.id })

// Subscriber: registered in the composition root
eventBus.subscribe(EVENTS.USER_CREATED, welcomeEmailHandler.handle)
eventBus.subscribe(EVENTS.USER_CREATED, auditLogHandler.handle)
```

- Subscribers MUST be idempotent and MUST NOT break the publisher's transaction. Technical failures in a subscriber are logged as technical exceptions.
- **Anti-patterns:** Singleton for convenience, God objects, deep inheritance trees, premature abstraction, patterns with a single implementation and no foreseeable second.

---

## 5. Database Conventions

### 5.1 Audit columns (per Section 0)

| Column                  | Type                                      | Requirement & owner                                                      |
| ----------------------- | ----------------------------------------- | ------------------------------------------------------------------------ |
| `createdAt`             | `timestamptz`, default `now()`            | **Mandatory on every table** (DB default).                               |
| `updatedAt`             | `timestamptz`, auto-updated               | **Mandatory on every table** (ORM `@updatedAt`).                         |
| `deletedAt`             | `timestamptz`, nullable (`null` = active) | **Mandatory on soft-deletable tables** (soft-delete aspect).             |
| `createdBy`/`updatedBy` | Same ID type as User PK (`cuid` / `uuid`) | **Audited business tables** (audit aspect / request context / `SYSTEM`). |
| `version`               | `Int`, default `1`                        | **Tables with concurrent edits** (optimistic locking).                   |

- Store request IP / security trails in centralized audit log tables (e.g. `AuthorizationAuditLog`) rather than duplicating IP columns on every table, unless Section 0 explicitly requires per-table IP columns.
- When automated via an audit aspect (`AsyncLocalStorage` + ORM extension), application code MUST NOT hand-assign audit fields. System/cron jobs MUST pass a defined `SYSTEM` actor instead of leaving `createdBy` accidentally `null`.

```prisma
/// Core user account profile.
model User {
  id        String    @id @default(cuid())
  email     String
  name      String
  status    UserStatus @default(ACTIVE)

  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  deletedAt DateTime?
  version   Int       @default(1)

  @@index([deletedAt])
  @@map("users")
}
```

### 5.2 Soft delete

- "Delete" = set `deletedAt = new Date()` (or per Section 0). Hard delete only for explicitly approved cases (GDPR erasure, ephemeral join tables, purge jobs).
- Reads MUST exclude soft-deleted rows by default (`deletedAt: null` via repository base or ORM extension). Reading deleted rows requires an explicit, named opt-in (`includeDeleted: true`).
- Unique constraints MUST account for soft delete: use a **partial unique index** (`UNIQUE (email) WHERE deleted_at IS NULL`) via SQL migration, otherwise a deleted row blocks re-use of the value.

### 5.3 IDs: one type everywhere

- Use the single ID type from **Section 0** (`cuid()` or `uuid()`) for _every_ PK, FK, and reference column (including `createdBy`/`updatedBy`, polymorphic refs, JWT `sub`, API path params, and FE types).
- Never mix `int`, `cuid`, and `uuid` across new tables. Never expose sequential integer IDs in public APIs when using opaque string IDs.

### 5.4 Enums: one strategy, `UPPER_SNAKE_CASE` everywhere

- **Casing rule:** Every enum value across the entire stack (DB, Backend constants, Zod schemas, API JSON payloads, Frontend) MUST use **`UPPER_SNAKE_CASE`** (e.g., `ACTIVE`, `INACTIVE`, `ON_LEAVE`, `FULL_TIME`, `PENDING`). Never mix `lower_snake_case`, `camelCase`, and `UPPER_SNAKE_CASE`.
- Choose **one** persistence strategy per **Section 0** and apply it to **all** enums:
  - **Strategy A (DB/Prisma native enum + mirrored constants):** Define `enum` in Prisma with `UPPER_SNAKE_CASE` values, mirror into a single `as const` object + `*_VALUES` tuple for Zod/TS/FE (see 6.2).
  - **Strategy B (text column + constants):** Store `UPPER_SNAKE_CASE` string in a `text`/`varchar` column validated by the `as const` object + `*_VALUES` tuple.
  - **Strategy C (lookup tables):** DB-managed CRUD-able reference tables with FKs.
- You MUST NOT mix native DB enums, lookup tables, and free-text columns arbitrarily. DB value, TS constant, validation schema, API payload, and FE option list MUST match identically.

### 5.5 Naming, Indexing & Safe Migrations

- Tables: plural `snake_case` (`@@map("leave_requests")`). Columns in code: `camelCase`. Booleans: `is*`/`has*`.
- Every FK, soft-delete column (`deletedAt`), and frequent filter/sort column MUST have an explicit index.
- Money: `Decimal` or integer minor units — never `float`.
- Store all timestamps in UTC; convert to user timezone at the UI edge.
- **Safe migrations:** Only via the ORM migration tool; never edit an already-applied migration. For breaking column renames/drops in production, use **expand-and-contract** (add new → backfill & dual-read → switch writes → drop old). Avoid table-locking operations on large tables without maintenance planning.

---

## 6. Constants: Single Source of Truth (No Magic Strings)

### 6.1 Typed property access vs. forbidden magic strings

- **Allowed:** Normal dot-access (`user.name`), destructuring (`const { name, email } = user`), and typed ORM selects (`select: { name: true, email: true }`) on TypeScript-typed objects — `strict: true` already enforces type safety and IDE rename refactoring.
- **Forbidden (MUST be constants):** Raw/magic strings and numbers anywhere a value is a domain token, protocol key, or unverified string boundary:
  - Enum/status values (`ORDER_STATUS.PENDING`), roles, permissions
  - Error codes, error layers, domain event names
  - Route paths, API endpoints, HTTP status codes, HTTP header names
  - URL query-param keys, sort/filter keys, form field names, table column IDs
  - Cache keys, `localStorage`/`sessionStorage` keys, React Query keys
  - Regexes, config keys, default pagination limits/caps, user-facing message/i18n keys

```ts
// ❌ Bad: magic strings at boundaries & business logic
if (order.status === "PENDING") { /* ... */ }
const page = searchParams.get("page")
throw new AppError("Duplicate email", 409, "Service", "USER_EMAIL_TAKEN")

// ✅ Good: dot-access on typed entity + constants for all domain/boundary strings
if (order.status === ORDER_STATUS.PENDING) { /* ... */ }
const page = searchParams.get(QUERY_PARAMS.PAGE)
throw new AppError(ERROR_MESSAGES.USER_EMAIL_TAKEN, HTTP_STATUS.CONFLICT, ERROR_LAYERS.SERVICE, ERROR_CODES.USER_EMAIL_TAKEN)
```

### 6.2 Constants file conventions

- Naming: object `SCREAMING_SNAKE_CASE` (`ORDER_STATUS`), keys `SCREAMING_SNAKE_CASE`, values for enums `UPPER_SNAKE_CASE`, always `as const`.
- Export a paired tuple (`*_VALUES` / `*_STATUSES`) and union type so Zod and TypeScript share one source of truth:

```ts
/** Lifecycle states of a customer order across DB, API, and UI. */
export const ORDER_STATUS = {
  PENDING: "PENDING",
  PAID: "PAID",
  SHIPPED: "SHIPPED",
  CANCELLED: "CANCELLED",
} as const

/** Allowed order status values for schema validation (e.g. Zod). */
export const ORDER_STATUS_VALUES = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.PAID,
  ORDER_STATUS.SHIPPED,
  ORDER_STATUS.CANCELLED,
] as const

/** Union type of all valid order statuses. */
export type OrderStatus = (typeof ORDER_STATUS_VALUES)[number]
```

- Module-specific constants live in `<module>.constants.ts` or `configs/entities/<entity>.config.ts` (per Section 0). Shared ones live in `constants/` or `configs/system/`. Never duplicate constants across modules — import or generate them from the API contract.

---

## 7. Frontend (React) Standards

### 7.1 Separate UI from logic: mandatory

- A component file contains **JSX and presentation only**. All state, effects, handlers, derived data, API calls, and form logic live in a **separate custom hook file** that the component calls.
- Follow the folder layout from **Section 0** (Layer-based `pages/`, `components/`, `hooks/`, `lib/` or Feature-based `features/<name>/`).

```tsx
// ✅ UI file: presentation only
/**
 * Renders the searchable, sortable user table. UI only; logic lives in `useUserTable`.
 *
 * @param props - Optional table display overrides.
 */
export function UserTable(props: IUserTableProps) {
  const { rows, isLoading, isError, refetch } = useUserTable(props)
  if (isLoading) return <TableSkeleton columns={USER_TABLE_COLUMNS.length} />
  if (isError) return <ErrorState onRetry={refetch} />
  if (rows.length === 0) return <EmptyState message={MESSAGES.USER_EMPTY} />
  return (/* pure JSX */)
}
```

- Components receive data and callbacks via props or hook return values; they NEVER call `fetch`/`axios` directly.
- Component splitting rules are defined in **7.2 (Component SRP)**.
- Server state via a query library (e.g. TanStack Query), never hand-rolled `useEffect` fetching. Forms via a form library (`react-hook-form`) + Zod schema validation.
- Hooks: one responsibility each, names start with `use`, return a stable, typed object.

### 7.2 Component SRP: one component, one responsibility

7.1 separates **UI from logic**. This section governs how the **UI itself** is split. A component has exactly **one reason to change**. If you can't describe it in one short sentence without "and", split it.

**Component roles**

| Role                            | Responsibility                                                                                                                | MUST NOT                                                        |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Page** (route entry)          | Read route context, call the page-level hook, **compose** sections into a layout.                                             | Contain detailed markup, table/row/form JSX, or business logic. |
| **Section / Feature component** | Render **one meaningful block** of a page (filter bar, data table, detail panel, form modal), wired to its own hook or props. | Render unrelated blocks or know about sibling sections.         |
| **Presentational component**    | Props in → JSX out (row, card, badge, empty state). Pure and reusable.                                                        | Fetch data, read URL/global state, or contain business rules.   |
| **Shared primitive** (`ui/`)    | Domain-agnostic building blocks (`Button`, `Input`, `Modal`, `Table`, `Pagination`).                                          | Import anything from a domain/feature module.                   |

**When to split (any ONE trigger means extract a component):**

- File exceeds ~150 lines, or JSX nests deeper than 3–4 levels.
- More than one reason to change (e.g. filters + table layout + row actions in one file).
- A `.map()` callback renders more than a few lines of JSX → extract `<Item />` / `<Row />`.
- Same JSX appears twice in a module (extract immediately); across modules, apply the rule of three, then move to shared components.
- A block has its own loading/empty/error state or local state.
- A conditional renders large branches → extract each branch into a named component.
- Modals, drawers, and dialogs are **always** their own component (with their own hook).

**When NOT to split:**

- Don't extract a 3-line, single-use fragment with no meaningful name.
- If splitting causes prop drilling across 3+ levels, fix it with **composition** (`children`/slots) or context instead.

**Hard limits**

| Item                         | Limit                                                                       |
| ---------------------------- | --------------------------------------------------------------------------- |
| Lines per component file     | ≤ ~150                                                                      |
| JSX nesting depth            | ≤ 3–4 levels                                                                |
| Props per component          | ≤ ~7 (more means it does too much, or needs a grouped object / composition) |
| Exported components per file | **1** (file name = component name, `PascalCase`)                            |

**Props rules:**

- Type props as `I<ComponentName>Props` (per Section 0). Callbacks are named `on*` (`onSubmit`, `onRowClick`).
- Pass only what the child needs (primitives or a small view-model over an entire raw entity).
- Avoid boolean-flag explosions (`isPrimary isLarge isGhost`). Use typed `variant`/`size` props or composition (`children`/slots).
- State lives in the **lowest** component that needs it; lift only when siblings must share it.

### 7.3 State Management & Styling Boundaries

| State category       | Tool / Home               | Rule                                                                         |
| -------------------- | ------------------------- | ---------------------------------------------------------------------------- |
| **Server state**     | TanStack Query            | All API reads/mutations, caching, invalidation, optimistic updates.          |
| **URL / view state** | Router search params      | Filters, search, sort, pagination, active tab (see 7.4).                     |
| **Global client**    | Zustand / React Context   | Auth session, theme, sidebar/UI preferences only — never mirror server data. |
| **Local UI state**   | `useState` / `useReducer` | Ephemeral input focus, open/closed popover, local toggles.                   |

- **Styling & Design System:** Never hardcode raw hex/rgb colors or arbitrary magic pixel spacing when design tokens/Tailwind utilities exist. Use semantic tokens (`bg-background`, `text-muted-foreground`, `border-destructive`) so light/dark mode and theming stay consistent.
- **Formatting:** Format dates, timezones, numbers, and currencies exclusively through shared formatting utilities (never inline `new Date().toLocaleString()` scattered across components).

### 7.4 UX rule: filters and queries live in the URL

- Every filter, search, sort, pagination, and tab selection MUST be reflected in **URL search params**, so refresh, back button, or a shared link restores the exact view.
- Use one reusable hook (e.g. `useQueryParamState`) built on the router's search-params API. Param keys come from **constants**.
- Rules:
  - The URL is the **single source of truth**; do not duplicate it in `useState`.
  - Parse + validate params, falling back to defaults on invalid input.
  - Reset `page` to `1` whenever a filter or search changes.
  - Debounce text search before writing to the URL; use `replace` for keystroke-level updates and `push` for discrete changes.
  - Omit params equal to their default value to keep URLs clean.

### 7.5 UX rule: every interactive element has complete states

All buttons and clickable elements MUST implement, via **shared** `<Button>`/`<IconButton>`/`<Link>` primitives:

| State            | Requirement                                                     |
| ---------------- | --------------------------------------------------------------- |
| Hover            | Visible change (color/elevation) + `cursor-pointer`             |
| Active / pressed | Visible pressed feedback (scale/darken)                         |
| Focus-visible    | Clear focus ring (keyboard accessibility)                       |
| Disabled         | Reduced emphasis, `cursor-not-allowed`, not focusable, no click |
| Loading          | Spinner + `aria-busy`, **blocks double-submit**                 |
| Transition       | Short, smooth (≈100–200 ms), respects `prefers-reduced-motion`  |

Also required for every data view: **loading**, **empty**, and **error** states (with retry). Destructive actions require explicit confirmation. Async actions give clear success/failure feedback.

### 7.6 General FE rules

- No inline business logic or magic strings in JSX. No `any`. No prop drilling beyond 2 levels (use composition/context).
- Accessibility: semantic HTML, labels for inputs, keyboard operable, sufficient contrast, `alt` text.
- Don't store tokens in XSS-exposed storage where avoidable; follow the project's auth strategy.

---

## 8. Code Comment Standard (Mandatory JSDoc)

All comments are in **English** and use **TSDoc/JSDoc** format so any developer can understand a symbol's contract immediately on hover without opening its body.

- **Mandatory coverage:** Every function, method, class, custom hook, and React component MUST have a JSDoc block. Simple types, DTOs, `I*Props` interfaces, and constant groups MAY use a compact single-line `/** ... */` doc-comment.
- **Anti-Parrot Rule:** Never restate the identifier name (e.g. `@param userId - The user ID`). Every JSDoc MUST add information that TypeScript's signature cannot express: **business intent, constraints/units/formats, side effects, `null`/empty edge cases, and thrown exceptions**.
- **No redundant types:** Omit `{Type}` in `@param` and `@returns` (TypeScript already defines them); keep `{ErrorClass}` in `@throws` because TypeScript does not have checked exceptions.

```ts
// ❌ Bad (parrot JSDoc — adds zero information beyond the signature)
/**
 * Finds user by email.
 *
 * @param email - The email.
 * @returns The user.
 */
async findByEmail(email: string): Promise<User | null>

// ✅ Good (clear contract in 3 seconds — no need to read the body)
/**
 * Looks up an active (non-deleted) user by normalized email for authentication.
 *
 * @param email - Case-insensitive email address; trimmed and lowercased internally.
 * @returns Matching active user entity, or `null` if not found or soft-deleted.
 */
async findByEmail(email: string): Promise<User | null>
```

**Class / Service / Repository:**

```ts
/**
 * <One-line summary of the responsibility.>
 *
 * <Why it exists / key business rules / constraints. Optional.>
 *
 * @pattern <Strategy | Repository | Observer | Adapter ... (if applicable)>
 * @layer   <Controller | Service | Repository | Strategy | Aspect ...>
 */
```

**Function / Method:**

```ts
/**
 * <One-line summary starting with an action verb explaining business intent.>
 *
 * <Business rule, side effects (DB write, event publish, cache invalidation), or constraints. Optional.>
 *
 * @param orderId - CUID/UUID of the order; must belong to the caller's workspace.
 * @returns Calculated net total in minor currency units, or `0` if the order has no active items.
 * @throws {NotFoundError} When the order does not exist or is soft-deleted.
 * @throws {ConflictError} When the order is already finalized and immutable.
 */
```

**Constants / Enum-like objects / Simple types & Props:**

```ts
/** Lifecycle states of an order across DB, API, and UI. */
export const ORDER_STATUS = { … } as const
```

**React hook:**

```ts
/**
 * Encapsulates user list fetching, URL-synced filters, and pagination handlers.
 *
 * @param options - Optional initial filter overrides.
 * @returns Reactive rows, loading/error states, and memoized filter/pagination callbacks.
 */
```

**React component:**

```tsx
/**
 * Renders the user management table with loading, empty, and error states.
 * UI only; state and query logic live in `useUserTable`.
 *
 * @param props - Display overrides and row selection callbacks (`IUserTableProps`).
 */
```

**Prisma models & enums:** use `///` doc-comments for models, enums, and non-obvious columns.

**Inline & section comments:**

- Only for _why_, trade-offs, workarounds, or non-obvious constraints. Never narrate the code.
- **Section dividers:** use a single plain comment `// Section Name` (or `{/* Section Name */}` in JSX). **MUST NOT** use decorative ASCII/Unicode divider bars or multi-line banners (`// ── … ──`, `// ═══`, `// --- … ---`, `// ===`) — they cause style drift and noisy diffs.
- Tagged forms only: `// TODO(owner): …`, `// FIXME(owner): …`, `// NOTE: …`, `// HACK(owner): … (link to issue)`. A `TODO` without an owner or context is not allowed.
- Delete outdated comments in the same change that makes them outdated.

---

## 9. Tooling, File Naming, Git & Operations

### 9.1 Package Manager & Scripts (`@antfu/ni`)

- Root `package.json` scripts, documentation, and agent commands MUST use **`@antfu/ni`** (`ni` install, `nr` run script, `nlx` execute binary, `nun` uninstall) — never hardcode `npm`, `yarn`, `pnpm`, or `bun` in shared scripts.
- Do **not** pin a restrictive `"packageManager"` field if developers use different PMs locally (`npm`, `pnpm`, `bun`) while production runs `bun` or `npm`.
- Sub-packages (`backend`, `frontend`, etc.) MUST invoke binaries directly (`tsx`, `vite`, `prisma`, `jest`, `eslint`) so every script works regardless of the active PM.
- **Single lockfile rule:** Commit only **one** lockfile matching production/CI. Never commit a second competing lockfile from a local machine.

### 9.2 File Naming, Imports & Formatting

- **Files:** Backend modules, services, hooks, configs, and utils use `kebab-case` (e.g. `leave-request.service.ts`, `error.middleware.ts`); React components & pages use `PascalCase` matching the single exported component (`UserTable.tsx`). Follow existing naming when modifying an established directory.
- **Imports:** Prefer configured path aliases (`@/`) over deep relative paths (`../../../`). Keep imports ordered via Prettier/ESLint rules. Avoid mega barrel files (`index.ts`) that re-export everything and cause circular dependencies or hurt tree-shaking.
- **Formatting:** Always respect the repo's Prettier/ESLint/Stylelint configuration. Never disable lint rules globally without a written justification (`// eslint-disable-next-line <rule> -- <why>`).

### 9.3 Git, PRs & Verification

- Use **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `perf:`, `test:`, `docs:`, `chore:`). Keep PRs focused on one logical change.
- Never commit `.env` files, API keys, credentials, or debug logs.
- Before considering any task done, run the project's verification gates (`nr format:check`, `nr typecheck`, `nr lint`, `nr test` — or `nr check:all`).

### 9.4 Operations & Observability

- Expose liveness/readiness health endpoints (`/health`, `/ready`) verifying critical dependencies (DB, cache).
- Handle `SIGTERM`/`SIGINT` with **graceful shutdown** (stop accepting new requests, drain in-flight requests, close DB/queue connections).
- Use consistent structured log levels: `debug` (dev diagnostics), `info` (key lifecycle & security audit events), `warn` (recoverable anomalies, rate limits, auth denials), `error` (technical exceptions requiring investigation).

---

## 10. Testing

- Services: unit tests with mocked `I*Repository` interfaces. Assert business exceptions by **error class and `errorCode`**, never by message text.
- Repositories/aspects: integration tests against a real test DB (including soft-delete filtering and partial unique indexes).
- Controllers/routes: end-to-end tests for status codes, envelope shape, auth/RBAC, and the global error handler (verifying a technical error yields a generic `500` with **no** internal detail leaked).
- FE: test hooks (logic + URL-param behavior) separately from components (rendering of loading/empty/error/data states).
- Test names describe behavior clearly: `should_throw_conflict_when_email_already_exists`.
- Every bug fix MUST include a regression test.

---

## 11. Agent Workflow (follow every task)

### Before writing code

1. Read **Section 0 (Project Decisions)** and the existing module you will touch. Follow existing patterns and file layout. Do not invent a parallel style.
2. Locate existing constants, schemas, hooks, shared components, and error codes. **Reuse before creating.**
3. If requirements are ambiguous, state your assumption explicitly in your summary rather than silently guessing. If an assumption affects the data model or API contract, ask first.

### While writing code

4. Make the smallest change that fully solves the task. Do not refactor unrelated code or reformat untouched files. If you spot a problem outside scope, mention it; don't fix it silently.
5. New code MUST follow this document even if surrounding legacy code does not. Flag the discrepancy instead of copying the bad pattern (never silently break live DB/API contracts without an explicit migration).
6. Add/update JSDoc comments on every touched function, class, hook, component, and export using Section 8.

### Definition of Done: self-review checklist

- [ ] Layers respected: no logic in controllers/routes/UI components; no DB access outside repositories
- [ ] Business errors thrown via `AppError` (or typed subclass); no `try/catch` noise; technical errors logged as `error` and return generic `500` + `requestId`
- [ ] No magic strings/numbers for statuses, roles, routes, error codes, query/form/cache keys (dot-access on typed objects is fine)
- [ ] All enums use `UPPER_SNAKE_CASE` from a single source of truth; ID type matches Section 0
- [ ] New tables have mandatory audit columns (`createdAt`, `updatedAt`, `deletedAt?`, etc.); soft delete & indexes respected
- [ ] DTOs used at API boundary; no raw entities, no `passwordHash`/tokens/`deletedAt` leaked; list endpoints are paginated
- [ ] Cross-cutting concerns handled by aspects, not copy-pasted; all TypeScript interfaces use `I` prefix
- [ ] FE: UI separated from hook logic; SRP limits respected (≤ ~150 lines, 1 export/file); state layers respected; filters/sort/pagination in URL; buttons have all 6 interactive states; loading/empty/error states exist
- [ ] JSDoc follows Section 8 (mandatory + anti-parrot); no `any`, no `console.log`, no dead/commented-out code
- [ ] Commands/scripts use `@antfu/ni` (`ni`/`nr`/`nlx`); no extra lockfiles; `format:check`, `typecheck`, `lint`, and `test` pass
- [ ] Any deviation from this document is justified in the summary

### Never do

- ❌ Return stack traces, SQL, or internal error text to a client
- ❌ Log expected business exceptions as `error` or swallow technical exceptions silently
- ❌ Hand-write audit fields, soft-delete filters, or auth checks inside business methods when aspects exist
- ❌ Mix ID types, mix enum casing/strategies, or mix Layer-based and Feature-based layouts in the same app
- ❌ Put business logic or HTTP calls inside a UI component file, or build monolithic pages/components
- ❌ Hardcode magic strings (statuses, routes, error codes, query params, roles) or hardcode `npm`/`pnpm`/`yarn`/`bun` in shared scripts
- ❌ Write parrot JSDoc comments that merely repeat parameter/function names
- ❌ Introduce a pattern, library, or abstraction without a concrete need in the current task
