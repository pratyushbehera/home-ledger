# Stage 8 · Automate · 02 Jan 2027

Starting revision ce3ac8a. Find the implementation with `git log -1 --diff-filter=A -- vercel.json`. The owner requested scheduled security, dependency, deployment and cleanup checks plus release evidence. See the [operator runbook](../engineering/automation.md) for triggers, limits, failure handling and pause instructions.

| Decision | Artifact | Verification |
|---|---|---|
| Keep monitoring independent of production secrets | [Daily workflow](../../.github/workflows/monitor.yml) and [public probe](../../scripts/health.mjs) | Sample, login, headers, anonymous document denial and protected job rejection. No email sent. |
| Recheck ownership controls and regressions weekly | [CI](../../.github/workflows/ci.yml) | Uses isolated Supabase, synthetic accounts and the SQL permission gate. |
| Review updates before applying them | [Dependabot](../../.github/dependabot.yml) | npm and Actions updates are proposed weekly. The lockfile audit fails at moderate severity or higher. |
| Keep privileged cleanup on Vercel | [Schedule](../../vercel.json), [handler](../../src/app/api/cron/vault/route.ts) and [shared recovery](../../src/features/vault/recover.ts) | Production preflight found zero eligible rows. A random secret was configured for production only. The job never accepts caller-selected paths. |

## Test record

- Initial npm audit reported two moderate and one high advisory. Ran `npm audit fix --ignore-scripts` and checked the four transitive package changes. A subsequent audit reported zero vulnerabilities. The update report identified ten packages with newer versions.
- The SQL permission gate, `npm run check`, `npm run test:e2e`, `npm run test:auth` and `npm run test:release` passed locally. The 42 tests comprise 25 unit, three preview, nine authenticated and five release cases. Throttled local median LCP was 548 ms for Today and 280 ms for the passport. These measurements describe the local lab.
- [Route tests](../../src/app/api/cron/vault/route.test.ts) cover missing and invalid secrets, HEAD, a bounded batch, partial failure and redacted errors. [Integration tests](../../tests/e2e/auth.spec.ts) exercised a scoped disposable asset. Dry run preserved both files. Two concurrent passes claimed one stale document exactly once and retained the ready file.
- Review [CI runs](https://github.com/pratyushbehera/home-ledger/actions/workflows/ci.yml) and [monitor runs](https://github.com/pratyushbehera/home-ledger/actions/workflows/monitor.yml) by revision and event. A manual rehearsal does not establish future timer execution. Check the first scheduled runs separately.
