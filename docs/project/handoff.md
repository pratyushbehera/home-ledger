# Handoff · 16 Dec 2026
B7 on feat/maintenance adds scheduling, service history and asset costs. Authorized B7 merge and push. Check current Git refs and CI before resuming. Preserve the unrelated local AGENTS.md edit.

Use [setup](../engineering/setup.md). Apply pending local migrations with `npx supabase migration up --local`. Keep data synthetic. Service scheduling uses explicit next dates. Home shows open tasks through day 30 and excludes archived assets. Repair visits are expense records. Under-repair lifecycle status remains independently controlled.

Next is B8. Build the signed-in dashboard and synthetic demo fixtures. Reuse reminder ordering and exact minor-unit arithmetic. Aggregate purchases and service expenses separately by current asset ID. Verify totals after archiving and restoration, with unknown amounts and multiple visits.
