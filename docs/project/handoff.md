# Handoff · 16 Dec 2026
B8 on feat/dashboard adds Today, recent activity, spending and sample passports. Check main and its GitHub Actions run before resuming. Preserve the unrelated AGENTS.md edit.

Follow [setup](../engineering/setup.md). B8 uses existing household-scoped reads and RLS. No new migration or database seed is needed. The synthetic preview is separate from signed-in records. For large histories, measure the cost of loading all paginated visits and lifecycle changes before optimizing.

Next is B9. Verify cleanup and purge behavior, review quality and privacy, repeat setup in a fresh environment and rehearse the demo and release checklist.
