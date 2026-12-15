# Handoff · 15 Dec 2026
B3 extends B2 on feat/asset-inventory. Authorized to merge and push B3. Verify Git state and hosted checks on resume. Preserve the pre-existing AGENTS.md edit.

Use [local setup](../engineering/setup.md). Existing databases require the additive inventory migration via `npx supabase migration up --local`. Use /home for owner inventory and / for the separate sample. Use synthetic data locally.

Next is B4. Build the asset passport and reversible archive and restore transitions. Preserve owner-scoped lookups and calendar dates. Inventory reads in 500-row batches, filters client-side and renders 20 results at a time. Consider server filtering for large inventories. Extend the currency lock before adding other monetary records.
