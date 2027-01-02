# Release runbook · Vercel and Supabase

**Status** · Planned procedure. The [local build](setup.md) works independently of hosting. A successful [CI run](../../.github/workflows/ci.yml) tests a disposable database and does not publish the app.

## 1. Prepare an isolated staging environment

Record the approved commit SHA, target team, staging domain, Supabase project reference and rollback build. Confirm costs and publishing authorization. Use separate staging and production projects. Keep production secrets away from branch previews and untrusted code.

From a clean checkout of the reviewed commit, use Node 24 and an authenticated operator account. Replace the placeholder with the staging reference. Enter credentials through secure prompts.

```sh
npm ci
npx supabase login
npx supabase link --project-ref "REPLACE_WITH_STAGING_REF"
npx supabase migration list --remote
npx supabase db push --remote --skip-vault --dry-run
```

Stop for a mismatched project, unexplained migration drift or missing backup. For an approved target, run `npx supabase db push --remote --skip-vault` and repeat `npx supabase migration list --remote`. Verify all [migrations](../../supabase/migrations) including vault limits. Run the [read-only permission check](../../tests/database/permissions.sql) in the staging SQL editor. Investigate any exception. Never reset a hosted database to fix drift.

## 2. Configure identity and application

- In Supabase Auth set the site URL to the stable staging HTTPS origin. Limit allowed redirects to trusted destinations. Enable email signup and configure both Confirm signup and Magic Link using [the code template](../../supabase/templates/code.html). Use six or eight digits. Local tests use six and the hosted SMTP test received eight. Match the template expiry text to the configured lifetime. Configure a verified SMTP sender and check rate limits.
- Import the repository root as Next.js on Vercel. Use Node 24, `npm ci` and `npm run build`. Keep system variables enabled. Use a stable preview domain for tests. Review automatic deployment settings before connecting main.
- In the correct environment, configure the four application keys and the production-only [cron secret](automation.md#vault-safety) from [.env.example](../../.env.example). Rebuild after changing values. Never commit a populated file.

| Variable | Source | Exposure |
|---|---|---|
| NEXT_PUBLIC_SUPABASE_URL | Target project API URL | Browser |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Same project's publishable key | Browser |
| SUPABASE_SECRET_KEY | Same project's secret key for privileged operations | Server only |
| APP_ORIGIN | Exact browser origin such as `https://staging.example.test`, without path or trailing slash | Server configuration |

A generated deployment URL can differ from APP_ORIGIN. Use the configured domain when testing writes. If a write fails, check the scheme and hostname before changing any policies.

## 3. Verify before release

Use two disposable synthetic households with controlled mailboxes. Record the build SHA and pass or fail for each row. Keep codes, file URLs, keys and account details out of evidence.

| Check | Required observation |
|---|---|
| Signed out | Sample opens. Private pages require authentication. |
| New and returning owner | Both codes arrive. The second login reopens the same home. |
| Persistence | Create a room, item, warranty and task. Reload and find the item by serial. |
| Vault | Preview a JPEG, upload and download a plain 4 MiB PDF on standard Vercel, reject an oversized upload. Check the worker and [runtime limits](hosting.md). |
| Isolation | Owner B cannot open A's passport or retrieve A's file. Signing out removes access. |
| Service | Complete once, verify one cost and one follow-up, then archive and restore. |
| Cleanup | Delete a disposable archived item and confirm its files disappear. Test fresh-code account removal with a disposable account. |
| Operations | Check redacted logs, quotas, alerts and [reconciliation](hosting.md#interrupted-operations). Rehearse restoring database and object backups in isolation. Record retention periods for each. |

## 4. Publish or roll back

After release approval repeat target checks, migration review and configuration for production. Build the same verified commit with production variables. A staging build can contain staging browser keys. Verify the production domain and repeat the synthetic checks before admitting real data. Record the URL, release tag, CI run and smoke results in the [evidence pack](../codex-evidence/README.md).

On exposure, data loss, wrong environment or blocked sign-in, halt rollout and restrict access. Restore the last compatible application build and repeat the checks. Database and Storage changes persist across application rollbacks. Use a reviewed forward migration or separately authorized recovery for data repairs. If hosting is deferred, verify the tagged source from a fresh checkout using [local setup](setup.md) and publish the tested revision and limitations.
