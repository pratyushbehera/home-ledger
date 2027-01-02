# HomeLedger · Codex evidence pack

[Final review](09-release-review.md) · [Submission narrative](../submission/narrative.md) · [Judge walkthrough](../submission/demo.md) · [Sanitized requests](prompt-log.md) · [Models and capabilities](model-usage.md) · [Project instructions](../../AGENTS.md) · [CI workflow](../../.github/workflows/ci.yml)

The owner supplied the concept, scope approvals and publication decisions. Codex worked in the repository from planning through documentation. Session records identify the GPT-6 family with the exact runtime variant unverified. The planning commit includes existing material and does not establish sole authorship.

| Stage | Codex contribution | Inspect |
|---|---|---|
| [1 · Understand](01-understand.md) | Compared household tools and defined a timed service-call task. User trials remain open. | [PRD](../product/prd.md) · 5b0789b |
| [2 · Plan](02-plan.md) | Mapped stories to milestones and selected a single web application with private storage. | [Backlog](../project/backlog.md) · [Decision](../architecture/decisions/001-platform.md) · 5b0789b |
| [3 · Build](03-build.md) | Implemented B0–B9 including OTP, owner policies, passports, vault, reminders, costs and deletion. | [Migrations](../../supabase/migrations) · 063277c through 29f9491 |
| [4 · Test](04-test.md) | Used Playwright, axe and performance instrumentation. Checked the PDF runtime in the production build. | [Browser tests](../../tests/e2e) · 7c278b3 |
| [5 · Review](05-review.md) | Hardened origins, storage limits and permissions. Local results included 39 cases and the SQL gate. | [Passing run](https://github.com/pratyushbehera/home-ledger/actions/runs/52217004938) · e2d66b4 |
| [6 · Document](06-document.md) | Captured synthetic UI, rendered diagrams and checked deployment commands against the pinned CLI. | [Guide](../product/guide.md) · [Runbook](../engineering/deployment.md) |
| [7 · Ship](07-ship.md) | Published [v0.1.1](https://github.com/pratyushbehera/home-ledger/releases/tag/v0.1.1) and checked the owner-deployed demo. Verified hosted OTP sessions, private file retrieval and household isolation. | [Release gates](../submission/checklist.md) |
| [8 · Automate](08-automate.md) | Daily public probes, dependency audit and bounded vault maintenance. Weekly update PRs and full CI. | [Run history](https://github.com/pratyushbehera/home-ledger/actions) |

## Trace a change

A service visit must produce one expense even on a retry. Follow [H7](../product/prd.md), the [transaction diagram](../architecture/overview.md#completing-a-scheduled-visit), the [service migration](../../supabase/migrations/20261216000300_service.sql) and [integration tests](../../tests/e2e/auth.spec.ts). Another example is the [catalog check](../../tests/database/permissions.sql) added after reviewing the scope of the original isolation tests.

Use `git log --reverse --oneline` for milestone order and `git show --stat e2d66b4` for the review changes. Match the checked-out SHA to the workflow run. The logs distinguish local measurements from hosted checks. No human usability results or production traffic are claimed.
