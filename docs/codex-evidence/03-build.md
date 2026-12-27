# Stage 3 · Foundation · 15 Dec 2026
Approved B0 on feat/foundation. Configured origin locally. Find the implementation with `git log --oneline -- src/app/page.tsx`. See [request](prompt-log.md) and [model](model-usage.md).

Codex created the App Router and strict TypeScript configuration, shared Tailwind tokens, status and list components, original SVG home, responsive sample tabs and search. See [preview](../../src/features/preview/preview.tsx), [CI](../../.github/workflows/ci.yml) and [setup](../engineering/setup.md). No real household data.

## Verification
- npm ci succeeded after selecting jsdom 27 for local Node compatibility. npm audit --omit=dev reported zero vulnerabilities. npm warned about deprecated ESLint 9 and fsevents install scripts. Review lint peer support before upgrading.
- Initial typecheck failed on the injected axe browser global. Added explicit types. Turbopack failed to bind its worker port even on retry. Selected Next Webpack for dev and build.
- npm run check passed lint, generated route types, strict tsc, one Vitest component test and optimized production build.
- npm run test:e2e passed three Playwright projects against the production server. Desktop Chromium, 320px Chromium and 360px WebKit checked navigation, empty search recovery, horizontal overflow and axe scans on three views. Automated scans do not establish full accessibility compliance.
- GitHub Actions configured for pull requests, main pushes and manual runs. No hosted execution yet. No backend, policy tests or deployment. Next milestone B1.

## B1 · 15 Dec 2026
Local Colima, Docker CLI and project Supabase CLI installed. A stale Docker Desktop helper blocked image pulls. Used isolated project-local Docker settings per [setup](../engineering/setup.md). Applied the [homes migration](../../supabase/migrations/20261215000100_homes.sql) on a new local volume. Only public local connection settings written to ignored .env.local. See `git log --oneline -- supabase/migrations`.

Server actions handle code request, verification, household creation and sign-out. Proxy refreshes cookies. Private routes verify identity, then use caller-scoped queries. Local Mailpit captures both signup and returning-user templates. Hosted email and expiration timing unverified.

- npm run check passed lint, strict types, one component test and production build.
- npm run test:auth passed four local cases across desktop Chromium and mobile WebKit. Direct API tests cover anonymous denial, two owners in both directions, forged owner, read and mutation restrictions, duplicate home and allowed rename. Browser tests cover invalid then valid code, setup, reload, sign-out and private navigation. WebKit initially raced a pending redirect. Waited for login URL and form before continuing, then reran successfully.
- npm run test:e2e passed all three sample-shell projects. CI definition updated, no remote run.
- Scope is homes only. Child tables need independent policies. Synthetic records persist locally. No publication or deployment.

## B2 · 15 Dec 2026
See `git log --oneline -- supabase/migrations/20261215000200_rooms.sql`. Added private room management, minimal item records, room assignment, search and owner settings. Name, locale and time zone are editable. INR stays fixed until B3 can enforce currency locking. The composite foreign key clears only room_id on room deletion.

- Applied the new migration locally with npx supabase migration up --local. Existing data retained.
- npm run check passed lint, types, the component test and production build. Reran lint and types after test edits.
- npm run test:auth passed six cases on desktop Chromium, 320px Chromium and 360px WebKit. Covered direct API isolation, foreign room assignment rejection, duplicate detection, move, removal, reload, unassigned search and time zone persistence.
- npm run test:e2e passed all three preview checks. Hosted checks are separate.

## B3 · 15 Dec 2026
Find the commit via `git log -1 -- supabase/migrations/20261215000300_inventory.sql`. Extended B2 records without resetting data. Added item fields, error recovery, household date and price validation, currency locking, editing, search and filters. See [inventory code](../../src/features/inventory/) and [integration checks](../../tests/e2e/auth.spec.ts).

- Applied npx supabase migration up --local. Tested direct API access with isolated synthetic owners, including rejected foreign edits, serial lookup, wrong currency, future dates, negative prices and permanent lock after clearing a zero price.
- npm run check passed lint, types, four Vitest cases and a production build.
- npm run test:e2e passed three shell projects. npm run test:auth passed six cases across desktop Chromium, 320px Chromium and mobile WebKit. Repeated after adding runtime row validation, expanded editor overflow and axe checks. The workflow saved similar names, reloaded purchase data and identified one item via serial and filters.
- Hosted evidence is available in [Actions](https://github.com/pratyushbehera/home-ledger/actions) by commit. Automated checks do not establish full accessibility compliance.

## B4 · 15 Dec 2026
Commit lookup via `git log -1 -- supabase/migrations/20261215000400_passports.sql`. Added private /items/[id] pages, copy fallback, lifecycle controls, archived inventory and versioned history. Purchase and creation appear alongside persisted repair and archive transitions. Proof, warranty and service scheduling remain separate milestones.

- Applied migration with npx supabase migration up --local. Direct API tests rejected anonymous and foreign transitions, direct status writes, history tampering and invalid dates. Concurrent identical transitions yielded one event and a stale-version rejection.
- Initial desktop flow passed. Adding a second owner page check exposed a nullable fixture result in type checking. Added an explicit error guard. Reran npm run check successfully including six Vitest cases, strict type checking, lint and production build.
- npm run test:e2e passed three sample shell cases. npm run test:auth passed six cases on desktop Chromium, mobile WebKit and 320px Chromium. Checked foreign URL denial, serial copy or fallback, archive visibility, restoration, retained history, signed-out access, overflow and automated accessibility. Hosted checks are indexed by commit in [GitHub Actions](https://github.com/pratyushbehera/home-ledger/actions).

## B5 · 16 Dec 2026
Find the vault commit with `git log -1 -- supabase/migrations/20261216000100_vault.sql`. Enabled local Storage, installed Sharp and qpdf, retained database volumes and applied the new migration. [Route](../../src/app/items/%5Bid%5D/documents/route.ts) validates the bounded upload before private storage. No browser admin credentials or public object URLs.

- Initial types rejected the subprocess environment and link lookup. Corrected the restricted environment and HTML anchor type. The first upload test returned 404 because the internal server origin differed from the browser. Configured APP_ORIGIN explicitly for Playwright and reran.
- npm run check passed lint, types, eight Vitest cases and the production build. npm run test:e2e passed three preview tests. npm run test:auth passed nine cases across desktop Chromium, mobile WebKit and 320px Chromium.
- Tested rejected active content, metadata removal, decoded preview, unchanged PDF bytes, retry, concurrent quota enforcement, signed-out and cross-owner access, direct Storage denial and cleanup of metadata and objects. Hosted result is indexed in [Actions](https://github.com/pratyushbehera/home-ledger/actions).

## B6 · 16 Dec 2026
Find the commit via `git log -1 -- supabase/migrations/20261216000200_warranties.sql`. Added independent editable coverage records and linked in-app reminders. See [warranty logic](../../src/features/warranty/model.ts) and [integration tests](../../tests/e2e/auth.spec.ts).

- Applied the additive migration with npx supabase migration up --local. Verified rejection of duplicate types, missing or reversed end dates, foreign asset binding and cross-owner reads and writes.
- npm run check passed lint, strict types, 11 Vitest tests and production build. Boundary cases included leap day, day 30 vs 31, future starts, missing records and household timezone differences. Reran lint and typecheck after extending browser coverage.
- npm run test:e2e passed three preview cases. npm run test:auth passed nine integration cases across desktop Chromium, mobile WebKit and 320px Chromium. Included reminder navigation, archive suppression, restoration, editing and removing a warranty without affecting the other. Hosted runs are indexed by commit in [Actions](https://github.com/pratyushbehera/home-ledger/actions).

## B7 · 16 Dec 2026
Commit lookup via `git log -1 -- supabase/migrations/20261216000300_service.sql`. Added [service workflows](../../src/features/service/) and owner-only task and visit transactions. Applied the local migration without resetting the stack.

- Direct API checks rejected cross-owner reads and writes, negative amounts, mismatched currency, invalid receipt IDs and future visits. Two simultaneous retries returned the same visit ID, one expense and one follow-up task. Reusing the key with a changed amount or completing the same task under a new key failed.
- The first desktop receipt test timed out on an exact label lookup. Checked the accessibility tree and selected the Receipt combobox by role. Reran npm run check, npm run test:e2e and npm run test:auth. Lint, types, production build, 14 Vitest tests, three shell cases and nine authenticated integration cases passed.
- Playwright covered scheduling, rescheduling, completion, corrections, archive and restore, cancellation, ownership totals and receipt removal on desktop, compact Chromium and mobile WebKit. Hosted results are indexed by commit in [Actions](https://github.com/pratyushbehera/home-ledger/actions).

## B8 · 16 Dec 2026
Find the implementation with `git log -1 -- src/features/dashboard/model.ts`. The [dashboard](../../src/features/dashboard/) reads household-scoped lifecycle and expense rows under the existing policies. It aggregates current asset IDs with exact minor units. The public demo uses static synthetic data.

- Checked archive and restore against a ₹1,299.05 purchase, ₹850 maintenance and ₹200 repair. With only the unpriced item remaining the total was unknown. Restoring the priced item returned ₹2,349.05 and one missing price.
- Initial vault tests hit a desktop setup timeout and ambiguous item controls on smaller screens. Changed Playwright to match the item control exactly. Reran `npm run check` and `npm run test:e2e`. Lint, type checking, production build, 17 Vitest cases and three browser preview cases passed. The authenticated suite then hit a server startup timeout and was retried separately.
- The standalone `npm run test:auth` rerun passed all nine cases including household isolation, archive and restore, quick actions and vault checks across desktop, 320px Chromium and 360px WebKit. Hosted results are indexed by commit in [Actions](https://github.com/pratyushbehera/home-ledger/actions).

## B8.1 · 17 Dec 2026
Find the change with `git log -1 --grep="modernize household navigation"`. The [workspace](../../src/features/dashboard/actions.tsx) uses household-scoped server views and the existing authorization boundary. No data migration. Synthetic household sign-in and screenshots at 320, 360 and 1280 CSS pixels verified the summary, sign-out placement and viewport widths. Private sessions and screenshots are excluded from source control.

- Initial lint flagged a raw root link. Switched the demo entry to Next Link. The first browser run passed three preview and nine authenticated cases. Extended tests for view geometry, spending comparisons and date filtering.
- Final rerun of `npm run check`, `npm run test:e2e` and `npm run test:auth` passed lint, types, production build, 18 Vitest cases, three preview cases and nine integration cases. Coverage includes two households, private files, visible sign-out, list layout, date filtering, spending reconciliation and navigation on compact Chromium, WebKit and desktop. See [Actions](https://github.com/pratyushbehera/home-ledger/actions) for the hosted result by commit.

## B9 · 27 Dec 2026
Find the commit via `git log -1 -- src/features/purge/action.ts`. Implemented [confirmation and purge](../../src/features/purge/), [inactive cleanup](../../scripts/reconcile.mjs) and [hosting guidance](../engineering/hosting.md).

- Applied additive migrations with `npx supabase migration up --local`. The first integration matrix rejected a forged warranty earlier than the original foreign-key check. Updated that assertion from SQLSTATE 23503 to 42501 and added freeze, fresh and stale upload, missing authorization, stale version, interrupted purge and identity removal checks. Used synthetic records only.
- Rehearsed `npm ci`, `npm run db:start` and `npm run build` from an isolated source copy on the same machine using temporary project and port overrides. Applied the additional delete policies incrementally. The demo search found the kitchen refrigerator. Verified a reconciliation dry run. Stopped the rehearsal stack. This was a local rehearsal with no remote deployment.
- Local Chromium production lab at 360 × 780 with cache disabled, 4× CPU slowdown, 80 ms latency, 4 Mbps down and 1.6 Mbps up. Seeded 100 items and 1,001 service rows. Checked ₹11,001 on Today. Three LCP samples in ms were 588, 244, 560 for Today and 556, 256, 256 for a passport. Median LCP was 560 and 256 ms respectively. Observed CLS through network idle was zero for all six loads. Real-device, screen reader and hosted checks remain open.
- Final rerun of `npm run check`, `npm run test:e2e` and `npm run test:auth` passed lint, types, production build, 19 Vitest tests, three preview and nine authenticated cases on desktop, mobile WebKit and compact Chromium. Hosted runs are indexed by commit in [Actions](https://github.com/pratyushbehera/home-ledger/actions).
- [First hosted run](https://github.com/pratyushbehera/home-ledger/actions/runs/52059093428) applied both migrations but Docker could not bind Mailpit port 54324. GitHub denied the integration rerun request. Added Linux ephemeral-port reservations for the Supabase range before outbound traffic on the disposable runner, preserving existing reservations. No local port or application changes.
