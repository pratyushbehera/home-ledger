import { createClient } from "@supabase/supabase-js";
import { reconcileVault } from "../src/features/vault/recover.ts";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw Error("Missing server configuration");
const apply = process.argv.includes("--apply");
const db = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const summary = await reconcileVault(db, apply);
console.log(summary);
if (summary.failed) process.exitCode = 1;
