// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import { GET } from "./route";
import { reconcileVault } from "../../../../features/vault/recover";
vi.mock("../../../../features/vault/storage", () => ({
  vaultServer: () => ({}),
}));
vi.mock("../../../../features/vault/recover", () => ({
  reconcileVault: vi.fn(),
}));
const key = "x".repeat(48);
function call(token: string, method = "GET") {
  return GET(
    new Request("https://example.test/api/cron/vault", {
      method,
      headers: { Authorization: "Bearer " + token },
    }),
  );
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
it("fails closed before accessing the vault", async () => {
  vi.stubEnv("CRON_SECRET", undefined);
  expect((await call("undefined")).status).toBe(401);
  vi.stubEnv("CRON_SECRET", key);
  expect((await call("y".repeat(48))).status).toBe(401);
  expect((await call(key, "HEAD")).status).toBe(401);
  expect(reconcileVault).not.toHaveBeenCalled();
});
it("bounds the batch and reports partial failures without caching", async () => {
  vi.stubEnv("CRON_SECRET", key);
  const summary = { apply: true, assets: 1, claimed: 1, failed: 0 };
  vi.mocked(reconcileVault)
    .mockResolvedValueOnce(summary)
    .mockResolvedValueOnce({ ...summary, failed: 1 })
    .mockRejectedValueOnce(Error("private detail"));
  const ok = await call(key);
  expect(await ok.json()).toEqual(summary);
  expect(reconcileVault).toHaveBeenCalledWith({}, true, 10);
  expect(ok.headers.get("cache-control")).toContain("no-store");
  expect((await call(key)).status).toBe(503);
  const failure = await call(key);
  expect(failure.status).toBe(503);
  expect(await failure.text()).toBe("");
});
