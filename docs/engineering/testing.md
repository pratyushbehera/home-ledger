# Verification strategy · pending Build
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
