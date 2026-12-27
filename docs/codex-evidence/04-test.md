# Stage 4 · 27 Dec 2026

Find the implementation via `git log -1 -- tests/e2e/release.spec.ts`. The [test procedure](../engineering/testing.md) uses the production Next build, local Supabase and synthetic records only. No hosted project was provisioned.

## Findings and corrections
- Standard Vercel requests could fail before reaching the vault. The [shared limit](../../src/features/vault/limits.ts) gives standard Vercel 4 MiB and configured large-body or local Node environments 5 MiB. The browser displays the cap before selection and distinguishes a gateway rejection from disconnection. The server checks independently.
- The native qpdf binary was a deployment dependency. A [pinned worker](../../scripts/check-pdf.mjs) now runs two bounded qpdf WebAssembly passes in disposable Node processes without disk files. The [build check](../../scripts/verify-vault.mjs) reads the route trace to verify that worker, loader, package metadata and WebAssembly are shipped. No apt installation is needed.
- The first type check required NODE_ENV in the isolated subprocess environment. Explicitly supplied only that variable. Typed performance samples to remove implicit any. The first maximum-size test incorrectly padded beyond the PDF end marker and received HTTP 415. Moved the padding inside the test file and recalculated offsets. No validation exceptions were added.
- [Browser regression](../../tests/e2e/auth.spec.ts) drops the first successful upload acknowledgement before the client receives it. The retry must reuse the original request ID and preserve the five-slot limit.
- [Release checks](../../tests/e2e/release.spec.ts) use two identical appliance names among 20 items, a 117-character serial, keyboard navigation, a byte comparison for the retrieved PDF and rejection one byte over the configured limit. Accessibility automation checks login, navigation, household views, inventory, passport and preview states. Automated timings are not human task times.

- WebKit initially returned 413 when Playwright replayed a browser File via route.fetch. The revised test sends the actual File, observes the server 201 and drops only the acknowledgement at the client.
- Axe found aria-allowed-role, landmark-one-main and page-has-heading-one during navigation. Both loading screens now retain main and an h1 with a separate status message. Added [loading tests](../../src/app/loading.test.tsx) and wait for the visible passport before scanning its final state.

## Open checks
A real phone file picker, physical keyboard and screen reader walkthrough, five-person trial, hosted OTP delivery and a deployed Vercel round trip remain unverified. Browser emulation and automated rules cannot certify WCAG conformance. No production keys or live deployment were used.

## Local results
- `npm run check` passed lint, Next type generation, strict TypeScript, 22 Vitest cases and production compilation. `npm run test:e2e` passed all three preview profiles.
- `npm run test:release` passed five cases plus the route trace guard. The standard Vercel profile used 4 MiB files. Automated retrieval took 1,981 ms on desktop Chromium, 394 ms on 360px WebKit and 1,947 ms on 320px Chromium. The Node profile used a 5 MiB file and took 1,946 ms on desktop. No axe violations were reported on the scanned states after remediation.
- In the [throttled lab profile](../engineering/testing.md), 100 synthetic assets and 1,001 services yielded the expected ₹11,001.00. Today LCP samples were 612, 544 and 252 ms. Passport samples were 580, 268 and 548 ms. Median CLS was 0.090 on both routes, within the 0.1 gate but close enough to monitor. Both median LCP values were under 2,500 ms.
- Final `npm run test:auth` passed all nine authenticated cases including cross-household policies, lost acknowledgements, private files, lifecycle, deletion and retries. Total local result was 39 passing automated cases. Hosted results are indexed by commit in [Actions](https://github.com/pratyushbehera/home-ledger/actions).
