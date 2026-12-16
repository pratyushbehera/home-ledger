import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

const status = parseEnv(
  execFileSync("supabase", ["status", "-o", "env"], { encoding: "utf8" }),
);
if (
  status.API_URL !== "http://127.0.0.1:54321" ||
  !status.SECRET_KEY?.startsWith("sb_secret_") ||
  !status.PUBLISHABLE_KEY?.startsWith("sb_publishable_")
) {
  throw new Error("Start local Supabase on the default ports first.");
}
writeFileSync(
  ".env.local",
  [
    "NEXT_PUBLIC_SUPABASE_URL=" + status.API_URL,
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=" + status.PUBLISHABLE_KEY,
    "SUPABASE_SECRET_KEY=" + status.SECRET_KEY,
    "APP_ORIGIN=http://localhost:3000",
    "",
  ].join("\n"),
  { flag: "wx", mode: 0o600 },
);
