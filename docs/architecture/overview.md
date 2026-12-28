# Application architecture
One Next.js App Router application targeting Vercel. A mobile browser reads server-rendered pages, with client components for forms, uploads and search. Server actions and route handlers validate input with Zod, verify the session and call domain functions with a request-scoped Supabase client. PostgreSQL enforces ownership even on direct API requests. Use private Storage for file bytes. No shared cache of household data.

- Routes in src/app compose features in src/features/{dashboard,inventory,passport,preview,purge,service,vault,warranty}. Keep formatting, Supabase adapters and identity checks in src/lib. SQL migrations and policies in supabase/migrations. Cross-feature tests in tests.
- Read passport by authorized asset ID. Derive lifecycle history from purchase, creation and status transitions. Display files and service visits separately. Calculate Today from filtered queries with separate cost aggregates to prevent join multiplication. Avoid a scheduler for date comparisons.
- Write task completion through a single transactional database function. Attach an existing private file by its same-asset receipt ID. File retries retain their request ID. See [schema](database-schema.md) and [security](security.md).
- Use Tailwind and a few accessible primitives, Lucide for labelled icons as needed. Native forms first. Add React Hook Form only for demonstrated complex editing. Use npm lockfile, ESLint, Vitest, Testing Library, Playwright and GitHub Actions.
- A hosted backend removes server maintenance but introduces quotas and provider coupling. Keep business rules in tested functions and versioned SQL. Revisit dedicated workers only when outbound delivery is in scope.

## Compatibility snapshot · 15 Dec 2026
Read-only [npm registry](https://registry.npmjs.org/) latest tags and peer ranges observed during planning. Candidates only. Verify with clean install, typecheck and build at kickoff.

| Packages | Compatibility finding |
|---|---|
| Next 16.5.1, React and React DOM 19.3.1 | React 19 satisfies Next peers. Node 24.13.1 installed exceeds Next minimum 20.9. Run lint separately per [Next installation](https://nextjs.org/docs/app/getting-started/installation). |
| @supabase/ssr 0.12.7 and @supabase/supabase-js 2.120.0 | Client satisfies ^2.114.0 peer and requires Node 22+. Follow [SSR setup](https://supabase.com/docs/guides/auth/server-side/nextjs). |
| TypeScript 7.0.2, Tailwind CSS 4.3.5, Zod 4.6.7 | Confirm compiler and lint plugin support before pinning. Use scaffold-supported compiler if needed. |
| Vitest 5.1.2, @testing-library/react 16.3.3, @playwright/test 1.66.0 | Node 24 meets test runner ranges. Include compatible Vite, DOM testing library, jsdom and React types. |

[Decision record](decisions/001-platform.md) · [Authentication](authentication.md)

## Request and trust boundaries

```mermaid
flowchart LR
  Phone[Browser] -->|Public root| Demo[Read-only fixtures]
  Phone -->|Private pages and actions| App[Next.js server]
  Phone -->|File requests| Vault[Node vault route]
  App -->|Email code and session| Auth[Supabase Auth]
  Vault -->|Verify session| Auth
  App -->|User session| DB[(Postgres with RLS)]
  Vault -->|Owner and usage checks| DB
  Vault -->|Server credentials| Store[Private Storage]
  Vault -->|Reserve and finalize| DB
```

The sample has no write path. Private pages use the signed-in identity. File operations require an ownership check before privileged storage access. Never give the browser a service credential. See [authorization rules](security.md) and [authentication](authentication.md).

## Household data model

```mermaid
erDiagram
  USERS ||--o| HOMES : owns
  HOMES ||--o{ ROOMS : contains
  HOMES ||--o{ ASSETS : owns
  HOMES ||--o{ VAULT_USAGE : meters
  ROOMS o|--o{ ASSETS : locates
  ASSETS ||--o{ DOCUMENTS : holds
  ASSETS ||--o{ LIFECYCLE : records
  ASSETS ||--o{ WARRANTIES : carries
  ASSETS ||--o{ TASKS : schedules
  ASSETS ||--o{ SERVICES : receives
  TASKS o|--o| SERVICES : completes
  DOCUMENTS o|--o{ SERVICES : supports
```

One Auth user can create one home. The diagram shows primary relationships. Child rows also carry the household ID. A service can exist without a task or receipt. See [constraints](database-schema.md) and [ordered migrations](../../supabase/migrations).

## Completing a scheduled visit

```mermaid
sequenceDiagram
  actor Owner
  participant App as Next.js
  participant DB as Postgres
  Owner->>App: Submit visit, cost and optional next date
  App->>App: Check origin, session and inputs
  App->>DB: Complete with request ID
  DB->>DB: Check ownership, replay and task state
  alt New valid completion
    DB->>DB: Record visit, close task and optionally schedule next
    DB-->>App: Commit once
  else Matching retry
    DB-->>App: Return existing result
  else Conflict or invalid reference
    DB-->>App: Reject without partial writes
  end
  App-->>Owner: Show outcome
```

A single transaction prevents a new expense from being saved without closing the original task. File bytes live outside Postgres, so uploads use reservations and [retryable cleanup](../engineering/hosting.md).
