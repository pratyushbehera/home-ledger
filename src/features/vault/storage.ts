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

export { recoverSlots } from "./recover";
