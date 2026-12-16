# Handoff · 16 Dec 2026
B6 on feat/warranties adds owner-scoped standard and extended coverage, including reminders on /home and provider details in the passport. B6 merge and push authorized. Verify refs and CI before resuming and preserve the unrelated AGENTS.md edit.

Use [local setup](../engineering/setup.md) and apply pending migrations with `npx supabase migration up --local` on existing local stacks. Keep synthetic warranty data independent of files. Reminders cover today through day 30, skip archived assets and refresh on page load.

Next is B7 service scheduling, repairs and costs. Reuse household calendar rules, extend the currency lock, and verify that repeated or concurrent service completion produces only one expense and next task.
