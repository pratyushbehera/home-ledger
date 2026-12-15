# HomeLedger
**Own smarter. Maintain better.** Your home's digital passport.

An India-first mobile web app for finding proof of purchase, checking warranty dates and tracking service costs. Start with the appliance most likely to need attention.
**Stage 3 · Asset inventory** — Email codes, private rooms, editable inventory, purchase details, search and filters and a separate read-only preview. Target release 03 Jan 2027.

Follow [local setup](docs/engineering/setup.md) for Docker, Supabase and verification. Run `npm run dev` and open [Sign in](http://localhost:3000/login). Use only synthetic data.

- [Product requirements](docs/product/prd.md) · [Research](docs/product/competitor-research.md) · [Priorities](docs/product/feature-prioritization.md)
- [Architecture](docs/architecture/overview.md) · [Experience](docs/design/design-system.md) · [Engineering setup](docs/engineering/setup.md)
- [Roadmap](docs/project/roadmap.md) · [Current handoff](docs/project/handoff.md) · [Evidence](docs/codex-evidence/README.md) · [Submission](docs/submission/checklist.md)

Read [AGENTS.md](AGENTS.md) before contributing. Use only synthetic examples.

## Inventory
On the signed-in home page, select **Add an item**. Only the name is required. Expand **Product and purchase details** for optional fields. Leave an unknown price blank. Zero is a recorded price and locks the currency. Choose your currency in Preferences before entering prices.

Expand an item to edit it or move it. Search by name, room, brand, model or serial and combine room and category filters. Use **Clear filters** to restore the newest-first list.
