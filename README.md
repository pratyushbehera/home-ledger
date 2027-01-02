# HomeLedger · Your home's digital passport

**Own smarter. Maintain better.** When the technician calls, which air conditioner needs service? HomeLedger puts the room, serial number, invoice, warranty and repair history on one mobile page. Finish the visit by recording the bill and setting the next service date.

[Watch the one-minute demo](https://github.com/pratyushbehera/home-ledger/releases/download/v1.0.0/HomeLedger-demo.mp4) · [Contest submission](docs/submission/narrative.md) · [Codex evidence pack](docs/codex-evidence/README.md) · [GitHub Actions](https://github.com/pratyushbehera/home-ledger/actions/workflows/ci.yml)

<img src="docs/submission/images/today.png" width="260" alt="Sample home with an overdue bedroom air filter task and upcoming washer service"> <img src="docs/submission/images/passport.png" width="260" alt="Bedroom AC passport with serial DEMO-COOLING, fan repair and expanded purchase record">

## Run locally

Use Node 24, npm and a running Docker engine. On first setup, allow time for the Supabase images to download. Keep local keys and mail private.

```sh
git clone https://github.com/pratyushbehera/home-ledger.git
cd home-ledger
npm ci
npm run db:start
npm run db:env
npm run dev
```

- **Explore without signing in.** Open [Today](http://localhost:3000/), follow the overdue filter task's Passport link and expand the purchase record. The read-only sample uses synthetic data fixed at 15 Dec 2026.
- **Save your own example.** [Sign in](http://localhost:3000/login) with `demo@example.test` and retrieve the code from [local Mailpit](http://127.0.0.1:54324). Confirm your home and choose **Add**. Only the item name is required. The sample stays separate.
- **Restart later.** Stop Next with Ctrl+C and run `npx supabase stop` to retain local data. Restart with `npm run db:start` and `npm run dev`. Skip environment generation on subsequent runs. See [setup, upgrades and tests](docs/engineering/setup.md).

## What to try

| Question | Where to look |
|---|---|
| Which invoice belongs to this unit? | Search Assets by room or serial. Open its passport to preview a photo or download a PDF. |
| What needs attention? | Check overdue tasks, the next service and standard or extended warranties ending within 30 days. |
| How much have we spent? | Compare known purchase and service costs. Missing prices stay visible. The sample totals ₹74,990 + ₹850 + ₹1,200 = ₹77,040. |
| What happens after resale? | Archive with a reason and date to pause reminders. Restore to recover the timeline or confirm permanent deletion separately. |

[Owner guide](docs/product/guide.md) · [Product requirements](docs/product/prd.md) · [Design system](docs/design/design-system.md)

## Engineering

A mobile-first Next.js App Router application uses TypeScript, Tailwind, Supabase Auth, Postgres row-level security and private Storage. One owner manages one household. Reminders refresh in the app. The current build requires a network connection and sends no outbound service reminders.

[Architecture diagrams](docs/architecture/overview.md) · [Security](docs/architecture/security.md) · [Deployment runbook](docs/engineering/deployment.md) · [Dependency notes](docs/engineering/notices.md)

With local Supabase running, follow the [verification sequence](docs/engineering/setup.md#verification). The [CI workflow](.github/workflows/ci.yml) checks fresh migrations and permissions, lint, types, unit tests, the production build and Playwright flows including two-household isolation.

**Release status** · [Try the live sample](https://home-ledger-gilt.vercel.app/) or [download v1.0.0](https://github.com/pratyushbehera/home-ledger/releases/tag/v1.0.0) · [MIT license](LICENSE). Use synthetic records only. See [verified scope and limitations](docs/submission/checklist.md) before using hosted sign-in.

[Automation and recovery](docs/engineering/automation.md) · [Contributor instructions](AGENTS.md) · [Roadmap](docs/project/roadmap.md) · [Progress](docs/project/progress.md) · [Handoff](docs/project/handoff.md) · [Submission checklist](docs/submission/checklist.md)
