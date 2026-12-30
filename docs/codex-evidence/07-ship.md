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
