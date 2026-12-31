# Stage 7 · Ship · 30 Dec 2026

**Scope** · Publish a runnable GitHub release and deploy on free Vercel and Supabase plans. Verify email codes, private files and separation between households. No paid upgrades authorized.

## Runnable source

[v0.1.0](https://github.com/pratyushbehera/home-ledger/releases/tag/v0.1.0) at [291698c](https://github.com/pratyushbehera/home-ledger/commit/291698ced1336631daa812da0db0a5d22ad3bc91) passed [GitHub Actions](https://github.com/pratyushbehera/home-ledger/actions/runs/52317493025). GitHub's unauthenticated repository API reported public visibility. The archive contains the placeholder environment file only. See [setup](../engineering/setup.md) and [demo](../submission/demo.md).

Downloaded the public tag archive and compared all 133 regular files byte for byte with the Git archive. They matched. In a clean source directory ran `npm ci`, `npm run db:env` with the existing local Supabase stack, the read-only SQL gate, `npm run check`, `npm run test:auth`, `npm run test:e2e` and `npm run test:release`. Lint, types, build, 22 unit cases, nine authenticated cases and three preview cases passed. Mailpit OTP, owner isolation and vault upload, retrieval and deletion were exercised locally.

The initial 100-asset, 1,001-service performance check saw an error page instead of the total. All five release cases passed on an unchanged suite rerun. The intermittent failure remains unexplained. No production performance claim follows from this run.

## Hosted verification

The owner deployed [the public sample](https://home-ledger-gilt.vercel.app/). Chromium at 360 × 780 opened the bedroom AC passport and verified ₹42,990 in its purchase record. A signed-out visit to /home reached the email form at /login. The document route with synthetic UUIDs returned HTTP 404, File unavailable, and private, no-store. This checks anonymous rejection only. The connected team could not resolve the deployment SHA.

| Gate | Observation |
|---|---|
| Vercel | Hobby team identified. Git import returned HTTP 403. No matching project was listed and the CLI reported signed out. |
| Supabase Cloud | CLI requires account login. No cloud migrations or keys were applied. |
| Email | Real delivery to controlled inboxes remains unverified. Mailpit captures local codes only. |
| Storage and isolation | Repeat the two-owner and file checks on the actual deployment before accepting personal records. |

Resume with the [deployment runbook](../engineering/deployment.md). Verify a zero-cost project allocation and sender configuration before provisioning. Stop for owner approval if a paid plan is required. Record the domain, revision, migration state, delivery results, storage checks and rollback rehearsal without secrets.

## Follow-up · production connection

The authenticated Vercel CLI resolved the supplied domain to the existing production Next.js project tracking main. The production environment includes Supabase URL, publishable key, server secret and database integration settings. Sensitive values were redacted. No new project or paid upgrade was requested.

The exact APP_ORIGIN was missing. Added the production HTTPS origin and redeployed. Vercel reported Ready. Playwright submitted the approved test address on the live sign-in page and reached the code prompt. This confirms request acceptance only.

Initial read-only probes returned HTTP 200 for Auth settings with email enabled. PostgREST returned PGRST205 for both homes and assets. The API could not find those tables in its schema cache. CLI account discovery stalled on local credential access and was stopped. Confirm the migration history with authenticated database access before changing the schema.

The tester confirmed delivery of a confirmation or magic link instead of the required six-digit code. Do not count that as an OTP pass. Configure both confirmation and magic-link templates with the [code template](../../supabase/templates/code.html) and verify a new sign-in.

## 31 Dec · SMTP retest

The owner confirmed an eight-digit code arrived after a production request through Playwright. The form and action previously required six digits. Updated both to accept exactly six or eight decimal digits, preserving leading zeros. Supabase still validates the submitted token. Added server action tests and browser validity checks. Delivery alone does not establish session creation.

The production environment still pointed to the same project. The anonymous Data API returned PGRST205 for homes, assets and documents. The storage API did not expose a vault bucket to the anonymous request. These results alone do not establish the privileged catalog state.

After Keychain authorization the CLI verified the target project, an empty public schema and ten pending migrations. Ran the remote dry run, applied all ten with vault secret changes skipped and checked the resulting catalog. The CLI read-only parser refused the leading BEGIN in the SQL gate. Reran the unchanged gate, which starts its own read-only transaction and rolls back. It passed. A separate SELECT verified nine tables with RLS and a private vault. Local npm run check and all nine authenticated browser cases passed.

## Hosted results · 31 Dec 2026

Vercel reported production Ready on [758db95](https://github.com/pratyushbehera/home-ledger/commit/758db9549a5477e90f581bef7ee7788386932252). The [workflow](https://github.com/pratyushbehera/home-ledger/actions/runs/52967689024) covers the code change. The original v0.1.0 tag remains the six-digit local release.

Two disposable synthetic users on the linked Supabase project each established a session through verifyOtp using an eight-digit code generated by the admin test API. Each used an ordinary user session to create its own home and asset. The second session could neither read nor update the first asset. Privileged access was limited to test setup and cleanup. This session test and the owner's reported email delivery were separate checks. No personal inbox code was collected or used to sign in.

The owner session uploaded a synthetic PDF through the public Vercel document endpoint (201) and downloaded matching bytes. Anonymous and foreign downloads returned 404. Foreign deletion returned 404 and a direct foreign Storage read failed. Owner deletion succeeded and a subsequent download returned 404. Removed both disposable accounts. No credentials or personal records were included in the evidence.

Remaining checks include an uninterrupted inbox-to-browser user trial, recovery rehearsal and the manual checks in the [submission checklist](../submission/checklist.md).
