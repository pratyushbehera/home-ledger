# Verification strategy · Stage 4
Use two synthetic households and a fixed clock near midnight IST. Reset only disposable test databases. No real uploads.

| Layer | Critical assertions |
|---|---|
| Vitest | INR rounding, unknown amounts, leap day, today ±1 and +30/+31, timezone rollover, archive exclusions |
| Testing Library | Keyboard focus, invalid code, empty results, lost connection, upload retry, confirmation dialog |
| Local Supabase | H1–H9 policies for anonymous, owner and second owner. Exercise direct select, insert, update, delete, RPC, object list and download. Test forged parent IDs, expired session, duplicate completion, rollback and purge retry. |
| Playwright | Login → two ACs → attach → reload → retrieve correct proof → complete service twice → check one ₹850 cost → archive → restore → sign out and back. Run Chromium desktop and mobile WebKit. |
| Manual | Real phone file picker, long serial, keyboard, screen reader, 200% zoom, reduced motion, slow network and [timed journeys](../product/prd.md) |

CI proposal on PR and main — clean install, lint, typecheck, unit/component tests, production build, isolated migrations and integration tests, then browser suite. Use minimal permissions and synthetic fixtures. Keep redacted failure traces only. Weekly dependency review after approval. Record run URLs and reruns before claiming active automation.

Measure Today and passport with 100 items on a throttled mobile profile. Target median LCP ≤2.5s and CLS ≤0.1 over three lab runs. Document profile and results. Block release on broken core journey, critical accessibility barrier, data loss, unresolved high severity issue or failed isolation test.

## Stage 4 automated checks
With the local stack and production build ready, run `npm run test:release`. The command checks Next output tracing, runs the standard Vercel upload profile across desktop Chromium, 360px WebKit and 320px Chromium, then checks normal Node uploads and performance on Chromium. It creates synthetic local users, including households with 20 and 100 assets. Never point these tests at a hosted project. Run browser suites sequentially. Use a quiet machine for performance numbers.

The [release spec](../../tests/e2e/release.spec.ts) checks keyboard entry, reduced motion, automated axe scans, long serial numbers, reflow with doubled root text size, maximum-size PDF retrieval and rejection above the cap. The lab profile uses an uncached 360 × 780 viewport with 4× CPU slowdown, 80 ms latency, 4 Mbps download and 1.6 Mbps upload. LCP and layout shifts are sampled until network idle. This synthetic measurement does not establish field performance or usability for people.
