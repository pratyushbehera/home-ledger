# Final release review · 02 Jan 2027

This is the closing review of the eight-stage submission. The baseline was cbdaff0. Use `git rev-parse v1.0.0` to resolve the exact packaged commit. See [submission gates](../submission/checklist.md) and [workflow runs](https://github.com/pratyushbehera/home-ledger/actions/workflows/ci.yml).

## Findings and changes

- The previous release preceded Stage 8. Version 1.0.0 includes the workflows, recovery controls and all eight evidence records. The owner chose the [MIT license](../../LICENSE) for original work.
- Mobile captures revealed a broken word in the passport navigation and incorrect singular search text. Changed the jump links to two columns on phones and four on larger screens. Added browser assertions for one and two results. Recaptured the corrected views.
- A synthetic household demonstrated two ACs, retrieval of a matching invoice, warranty status and completion of a ₹1,200 task. The total remained ₹44,190 after reload and the next task appeared on 2 April. The demo user and its private file were removed. The [walkthrough](../submission/demo.md) uses stills from Chromium at 390 × 844, with separate explanatory captions. The MP4 decoded to 1,440 frames at 24 fps.

## Checks

- Exported the staged app, tests and lockfile into an isolated directory. Ran npm ci, npm run db:env against the existing local Supabase instance and the read-only SQL permission gate. Fresh database creation is covered separately by CI.
- npm run check passed lint, types, 25 unit cases and build. npm run test:e2e, npm run test:auth and npm run test:release passed 3, 9 and 5 cases respectively. The local throttled median LCP was 564 ms for Today and 552 ms for the passport.
- npm audit reported zero known vulnerabilities. The production health probe passed. Anonymous GitHub checks returned public history and HTTP 200 for instructions, source, tests and evidence.
- Scanned 414 reachable Git blobs at baseline and 30 generated client scripts for selected token formats, private key headers, credential-bearing database URLs, local user paths and personal email patterns. No matches. Public Git author metadata is preserved. This is a limited pattern check, not an independent audit.
- Confirmed the project history starts 15 Dec 2026. The planning baseline included existing notes. The owner must attest to originality and eligibility. No contest form was submitted by Codex.
