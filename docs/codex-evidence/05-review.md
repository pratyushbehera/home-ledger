# Stage 5 · Review · 28 Dec 2026

Base commit [7c278b3](https://github.com/pratyushbehera/home-ledger/commit/7c278b3ae642efa49f10686c2c03e333b14a5385). Resolve the review commit with `git log -1 -- tests/database/permissions.sql`. This is a Codex review of the shared repository and local Supabase, with no independent human sign-off.

## Findings and changes

| Priority | Finding | Resolution and evidence |
|---|---|---|
| High | No cross-instance budget before private file processing and downloads | [Migration](../../supabase/migrations/20261228000100_vault_limits.sql) binds one atomic counter per operation to the authenticated household. The [route](../../src/app/items/%5Bid%5D/documents/route.ts) checks ownership and budget before reading bytes or starting qpdf. Failure to check the budget stops processing. |
| Medium | Mutations depended on framework origin handling outside the vault | The writable [request client](../../src/lib/household.ts) requires exact APP_ORIGIN. The vault separately checks origin and its mutation header. Cross-origin file deletion is covered in Playwright. |
| Medium | The browser could receive unnecessary private fields in More | [Home](../../src/app/home/page.tsx) now fetches only room assignment and status for counts and sends just room metadata and counts to settings. The release test checks the response for a synthetic serial. |
| Medium | Browser isolation headers were inconsistent | [Next config](../../next.config.ts) denies framing and object embeds, restricts base URLs and form targets, disables referrers, MIME sniffing and unused device permissions. This is a partial CSP. A script nonce policy remains a separate compatibility decision. |
| Medium | Fresh databases had no automated catalog review | [Read-only SQL gate](../../tests/database/permissions.sql) runs on local Supabase and CI. It checks RLS, client grants, privileged function search paths and vault privacy. Behavioral checks still exercise ownership and concurrent requests. |
| Low | A direct dependency used a floating latest selector | Pinned lucide-react to the already locked 1.92.0. |

## Architecture and data boundaries

Retain the App Router modular monolith. Server components authorize and query, small client components handle interactive forms, and Postgres transactions serialize lifecycle and service updates. No new network service is necessary. Inventory queries use 500-row pages and stable ID tie-breaks. Today still aggregates all history in memory. Revisit database aggregation and cursor-based pagination before supporting substantially larger homes. Avoid adding a shared cache for personalized responses.

Reviewed sign-in, setup, inventory, rooms, lifecycle, warranty, maintenance, storage and deletion paths. The original eight tables had RLS enabled. The ninth counter table has RLS with no direct client access. Owner checks constrain RPCs, and the vault and purge use server-only credentials. Composite foreign keys bind related records to the same household. The [permissions gate](../../tests/database/permissions.sql) complements two-owner integration tests. Authenticated file operations are limited to 30 mutations and 120 reads per household per 60-second window. Other write paths still need deployment-level abuse monitoring.

## Dependencies and delivery

- `npm audit --json` returned zero known advisories across production and development dependencies. Reviewed lockfile sources and license fields. All standalone packages have registry resolutions and integrity entries. Six nested Tailwind WASM dependencies are bundled with their parent. The private project root has no license declared. Confirm the intended project license before distributing a release.
- Production license metadata includes MIT, ISC, Apache-2.0, BSD, 0BSD, CC-BY-4.0 and LGPL entries for Sharp/libvips distributions. Preserve upstream notices and review redistribution obligations for any packaged binaries. The npm audit does not independently assess embedded native or WebAssembly libraries. Track the qpdf runtime separately.
- Pattern scan of 322 historical Git blobs and 29 production client JavaScript bundles found no matches for the selected secret-key, GitHub token, JWT, private key and credential-bearing Postgres URL patterns. Client chunks had no SUPABASE_SECRET_KEY reference. This is limited pattern coverage.
- Reviewed workflow permissions, clean install, isolated migrations, Node 24 build, worker tracing, streaming, exact origin and file-size configuration. The connected Vercel account returned no project for this repository. No live deployment, provider audit or external email test was performed. Use the [hosting checklist](../engineering/hosting.md) before accepting production data.

## Verification
Applied `npx supabase migration up --local` without resetting the database. Executed the read-only psql catalog gate from [setup](../engineering/setup.md). Ran `npm run check`, `npm run test:e2e`, `npm run test:release` and `npm run test:auth`. Lint, types, production build, route tracing and all 39 cases passed locally (22 Vitest, 3 preview, 5 release, 9 authenticated). Both median LCP results were 264 ms with median CLS of 0.090 in the throttled local profile. The two concurrent reads at one remaining slot returned 200 and 429. A read after expiry succeeded. Anonymous and second-household requests could not charge the first household. The settings response omitted the target serial. Hosted runs are indexed by commit in [Actions](https://github.com/pratyushbehera/home-ledger/actions).
