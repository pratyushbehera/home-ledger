import { it, expect } from "vitest";
import { recentOtp } from "./fresh";
it("requires a recent OTP on the current session, independent of token refresh", () => {
  const entry = { method: "otp", timestamp: 1000 };
  expect(recentOtp([entry], 1600)).toBe(true);
  expect(recentOtp([entry], 1601)).toBe(false);
  expect(recentOtp([entry], 999)).toBe(false);
  expect(recentOtp([{ ...entry, method: "password" }], 1000)).toBe(false);
  expect(recentOtp(undefined)).toBe(false);
});
