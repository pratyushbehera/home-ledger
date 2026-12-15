# Stage 3 · Foundation · 15 Dec 2026
Approved B0 on feat/foundation. Configured origin locally. Find the implementation with `git log --oneline -- src/app/page.tsx`. See [request](prompt-log.md) and [model](model-usage.md).

Codex created the App Router and strict TypeScript configuration, shared Tailwind tokens, status and list components, original SVG home, responsive sample tabs and search. See [preview](../../src/features/preview/preview.tsx), [CI](../../.github/workflows/ci.yml) and [setup](../engineering/setup.md). No real household data.

## Verification
- npm ci succeeded after selecting jsdom 27 for local Node compatibility. npm audit --omit=dev reported zero vulnerabilities. npm warned about deprecated ESLint 9 and fsevents install scripts. Review lint peer support before upgrading.
- Initial typecheck failed on the injected axe browser global. Added explicit types. Turbopack failed to bind its worker port even on retry. Selected Next Webpack for dev and build.
- npm run check passed lint, generated route types, strict tsc, one Vitest component test and optimized production build.
- npm run test:e2e passed three Playwright projects against the production server. Desktop Chromium, 320px Chromium and 360px WebKit checked navigation, empty search recovery, horizontal overflow and axe scans on three views. Automated scans do not establish full accessibility compliance.
- GitHub Actions configured for pull requests, main pushes and manual runs. No hosted execution yet. No backend, policy tests or deployment. Next milestone B1.
