# Ordered backlog
Each row is a reviewable milestone. See [acceptance criteria](../product/prd.md) and [test plan](../engineering/testing.md). B0–B9 implemented. Release gates remain open.

| Work | Requires | Exit evidence |
|---|---|---|
| B0 Bootstrap strict app, tokens, lockfile, sample test and CI | Planning approval | Clean install, lint, typecheck, test, build and mobile shell check |
| B1 H1 auth, home, policies | B0, local Supabase | Two users cannot read or write across homes |
| B2 H2 rooms and preferences | B1 | Move survives room removal |
| B3 H3 inventory | B2 | Persist and retrieve two similar items |
| B4 H4/H9 passport and transitions | B3 | Restore retains timeline |
| B5 H5 private proof | B4 | Cross-owner download denied and retry clean |
| B6 H6 warranty | B4 | Date boundary suite |
| B7 H7 task list then service transaction | B4, B5 for receipts | Concurrent retries yield one expense |
| B8 H8 dashboard and seed | B6, B7 | Totals reconcile after archive |
| B8.1 UI modernization | B8 | Dedicated views, mobile navigation, desktop sidebar and visible sign-out |
| B9 Purge, quality and release | B8.1 | Cleanup, review fixes, fresh setup and verified demo |

Only take [optional scope](../product/feature-prioritization.md) if B9 readiness checks are green and verification time is protected.
