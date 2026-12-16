import "server-only";
import { createClient } from "@supabase/supabase-js";

export function vaultServer() {
  const key = process.env.SUPABASE_SECRET_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!key || !url) throw Error("Vault configuration missing");
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

// Reclaim interrupted uploads and deletions on the next write to this asset.
// Claim only stale rows so a concurrent promotion to ready always wins.
export async function recoverSlots(
  admin: ReturnType<typeof vaultServer>,
  home: string,
  asset: string,
) {
  const cutoff = new Date(Date.now() - 86400000).toISOString();
  const { data } = await admin
    .from("documents")
    .update({ state: "deleting", changed_at: new Date().toISOString() })
    .eq("home_id", home)
    .eq("asset_id", asset)
    .in("state", ["pending", "deleting"])
    .lt("changed_at", cutoff)
    .select("id");
  for (const doc of data ?? []) {
    const { error } = await admin.storage
      .from("vault")
      .remove([home + "/" + asset + "/" + doc.id]);
    if (!error)
      await admin
        .from("documents")
        .delete()
        .eq("id", doc.id)
        .eq("state", "deleting");
  }
}
