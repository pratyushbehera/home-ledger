import { expect, it, vi } from "vitest";
import { authenticate } from "./actions";

const verifyOtp = vi.hoisted(() => vi.fn());
vi.mock("../lib/household", () => ({
  clientForRequest: async () => ({ auth: { verifyOtp } }),
}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

it("passes only six or eight digits to Supabase and preserves leading zeros", async () => {
  const email = "owner@example.test";
  verifyOtp.mockResolvedValue({ error: { message: "invalid" } });
  for (const code of ["012345", "00123456", "0123456", "123456789", "abcdef"]) {
    const form = new FormData();
    form.set("code", code);
    const state = await authenticate({ email, message: "" }, form);
    expect(state.message).toContain("Invalid");
  }
  expect(verifyOtp.mock.calls).toEqual([
    [{ email, type: "email", token: "012345" }],
    [{ email, type: "email", token: "00123456" }],
  ]);
});
