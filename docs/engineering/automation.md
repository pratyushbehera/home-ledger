# Operations · HomeLedger

Times are UTC schedule targets. Check actual start times and results in the linked consoles. No paid monitoring service or shared GitHub database credential is required.

| When | Automation | Evidence and response |
|---|---|---|
| Daily 04:43 | [Health and dependencies](../../.github/workflows/monitor.yml) | Check [both jobs](https://github.com/pratyushbehera/home-ledger/actions/workflows/monitor.yml). Each has a five-minute timeout and read-only repository permissions. |
| Mondays 03:23, main pushes and pull requests | [Full regression](../../.github/workflows/ci.yml) | Fresh local Supabase, SQL permission checks, lint, typecheck, unit tests, build and browser suites. Examine the first failing step before rerunning. |
| Weekly | [Dependabot](../../.github/dependabot.yml) | Review proposed npm and GitHub Actions updates. Inspect lockfile integrity and run CI before merging. No automatic merge. |
| Daily 21:17 | [Vercel Cron](../../vercel.json) | Check the production project's Cron Jobs and function logs for the last invocation, response status and counts. |

## Triage

- Reproduce a public probe with `node scripts/health.mjs`. It checks the sample and login pages, browser security headers, a random anonymous file request and unauthenticated cleanup rejection. It sends no email and uses no real documents. A pass does not prove SMTP or authenticated reads work. For incidents use the [release checks](deployment.md).
- Run `npm audit --audit-level=moderate` to reproduce the security gate. Investigate the advisory, patch a branch and rerun all tests. The separate `npm outdated` report is informational. Check repository Actions notifications and enable workflow runs in forks before relying on schedules.
- Use **Run workflow** on main to repeat either Actions workflow. Only the Vercel job performs cleanup. For missing runs check schedule status, project ownership and failed deployments.

## Vault safety

Set CRON_SECRET as a production-only sensitive Vercel variable with at least 32 random bytes encoded as hex. Redeploy after rotation. Never put it in client configuration, URLs, screenshots or logs. The [route](../../src/app/api/cron/vault/route.ts) accepts an authenticated GET and rejects missing or mismatched secrets before opening the vault. Vercel supplies the bearer header. Preview environments should have no secret.

Each run selects the ten oldest pending or deleting rows older than 24 hours. For each distinct asset, the atomic claim checks household, asset, state and age again. It may also claim other stale slots for that asset, up to five total per asset. A second run cannot reclaim a freshly claimed row. Ready and fresh rows are excluded. Delete object bytes before metadata. Storage failures retain a retryable row. A 503 or timeout needs investigation. Partial work can remain until the next eligible run. Check [manual recovery](hosting.md#interrupted-operations) for a backlog. Never widen the state filter to clear a backlog.

To pause, disable the schedule in Vercel or remove its entry and deploy. Rotate the secret if compromise is suspected. Removing a schedule cannot restore files. This job does not purge user accounts or sweep arbitrary objects.
