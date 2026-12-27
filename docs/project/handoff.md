# Handoff · 27 Dec 2026
B9 on codex/b9-purge completes the planned build. Check the branch, main and hosted run before resuming. Preserve the unrelated AGENTS.md edit. Never reset the existing local Supabase volume.

Apply both B9 migrations with `npx supabase migration up --local` before using the updated app. The development stack already has them. See [operations](../engineering/hosting.md) and [test evidence](../codex-evidence/03-build.md).

Next is Stage 4 Test. Use synthetic households for the mobile retrieval trial, real-device file handling, keyboard and screen reader checks and the complete release matrix. Continue with Review, Document, Ship and Automate. No live deployment, provider configuration or scheduled cleanup yet. Resolve upload limits, qpdf availability, email delivery and retention before a hosted release. A verified runnable release is also allowed. Target readiness by 03 Jan 2027. Confirm the contest cutoff before submission on 05 Jan.
