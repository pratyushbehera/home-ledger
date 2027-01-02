import type { SupabaseClient } from "@supabase/supabase-js";
// Reclaim interrupted uploads and deletions on the next write to this asset.
// Claim only stale rows so a concurrent promotion to ready always wins.
export async function recoverSlots(
  admin: SupabaseClient,
  home: string,
  asset: string,
) {
  const cutoff = new Date(Date.now() - 86400000).toISOString();
  const { data, error: claimError } = await admin
    .from("documents")
    .update({ state: "deleting", changed_at: new Date().toISOString() })
    .eq("home_id", home)
    .eq("asset_id", asset)
    .in("state", ["pending", "deleting"])
    .lt("changed_at", cutoff)
    .select("id");
  if (claimError) throw Error("Cleanup claim failed");
  let failed = 0;
  for (const doc of data ?? []) {
    const { error } = await admin.storage
      .from("vault")
      .remove([home + "/" + asset + "/" + doc.id]);
    if (error) {
      failed++;
      continue;
    }
    const removed = await admin
      .from("documents")
      .delete()
      .eq("id", doc.id)
      .eq("state", "deleting");
    if (removed.error) failed++;
  }
  return { claimed: data?.length ?? 0, failed };
}

// The scan is advisory. recoverSlots rechecks state and age in the UPDATE.
export async function reconcileVault(
  admin: SupabaseClient,
  apply = false,
  limit = 100,
  onlyAsset?: string,
) {
  const scan = admin
    .from("documents")
    .select("home_id,asset_id")
    .in("state", ["pending", "deleting"])
    .lt("changed_at", new Date(Date.now() - 86400000).toISOString())
    .order("changed_at")
    .order("id")
    .limit(limit);
  if (onlyAsset) scan.eq("asset_id", onlyAsset);
  const { data, error } = await scan;
  if (error) throw Error("Unable to inspect interrupted uploads");
  const assets = new Map(data.map((d) => [d.asset_id, d.home_id]));
  let claimed = 0,
    failed = 0;
  if (apply) {
    for (const [asset, home] of assets) {
      const result = await recoverSlots(admin, home, asset);
      claimed += result.claimed;
      failed += result.failed;
    }
  }
  return { apply, assets: assets.size, claimed, failed };
}
