import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const origin = "https://home-ledger-gilt.vercel.app";
async function probe(path, status, marker) {
  const response = await fetch(origin + path, {
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(response.status, status, "Unexpected HTTP status");
  if (marker) {
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.ok((await response.text()).includes(marker), "Page marker missing");
  } else {
    assert.match(response.headers.get("cache-control") ?? "", /no-store/);
    await response.body?.cancel();
  }
}
await probe("/", 200, "Sample home");
await probe("/login", 200, "Send code");
await probe(`/items/${randomUUID()}/documents?file=${randomUUID()}`, 404);
await probe("/api/cron/vault", 401);
console.log("Sample, login, headers and anonymous access checks passed.");
