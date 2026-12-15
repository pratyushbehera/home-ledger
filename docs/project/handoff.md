# Handoff · 15 Dec 2026
B2 on feat/rooms extends the authentication and foundation commits. The owner approved fast-forwarding main and pushing these four branches. Verify current refs and hosted checks before resuming. Future publication still needs authorization.

Use [local setup](../engineering/setup.md). Existing B1 databases need the rooms migration via `npx supabase migration up --local`. Use /home for real records and / for the sample. Use synthetic data locally.

Next is B3. Extend assets via a new migration, preserve existing IDs and room links, add editing, purchase details, filters and sorting. Keep currency fixed until monetary locking is enforced. Revisit pagination before reaching the API row cap. Preserve the existing AGENTS.md edit.
