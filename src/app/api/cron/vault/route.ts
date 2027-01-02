import { timingSafeEqual } from "node:crypto";
import { reconcileVault } from "../../../../features/vault/recover";
import { vaultServer } from "../../../../features/vault/storage";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  const secret = process.env.CRON_SECRET;
  const provided = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + secret);
  if (
    request.method !== "GET" ||
    !secret ||
    secret.length < 32 ||
    provided.length !== expected.length ||
    !timingSafeEqual(provided, expected)
  ) {
    return new Response(null, { status: 401, headers });
  }
  try {
    const summary = await reconcileVault(vaultServer(), true, 10);
    console.info("Vault cleanup", summary);
    return Response.json(summary, {
      status: summary.failed ? 503 : 200,
      headers,
    });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
