import { createClient } from "@supabase/supabase-js";
import { recoverSlots } from "../src/features/vault/recover.ts";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw Error("Missing server configuration");
const apply = process.argv.includes("--apply");
const db = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const { data, error } = await db
  .from("documents")
  .select("home_id,asset_id")
  .in("state", ["pending", "deleting"])
  .lt("changed_at", new Date(Date.now() - 86400000).toISOString())
  .order("changed_at")
  .limit(100);
if (error) throw Error("Unable to inspect interrupted uploads");
const assets = new Map(data.map((d) => [d.asset_id, d.home_id]));
let claimed = 0,
  failed = 0;
if (apply)
  for (const [asset, home] of assets) {
    const result = await recoverSlots(db, home, asset);
    claimed += result.claimed;
    failed += result.failed;
  }
console.log({ apply, assets: assets.size, claimed, failed });
if (failed) process.exitCode = 1;
