import { it, expect } from "vitest";
import { status, expiring, daysLeft } from "./model";
import { calendarDay } from "../inventory/model";
const today = "2028-02-29";
const policy = (ends_on: string, starts_on: string | null = null) => ({
  starts_on,
  ends_on,
  kind: "standard" as const,
  asset_id: "asset",
});
it("keeps missing, future, active and expired coverage distinct", () => {
  expect(status(undefined, today)).toBe("Unknown");
  expect(status(policy("2028-02-28"), today)).toBe("Expired");
  expect(status(policy(today, today), today)).toBe("Ends today");
  expect(status(policy("2028-03-01"), today)).toBe("Ends tomorrow");
  expect(status(policy("2028-03-01", "2028-03-01"), today)).toBe("Upcoming");
  expect(status(policy("2028-03-31"), today)).toBe("Active");
});
it("orders both types independently within the inclusive 30-day window", () => {
  const last = policy("2028-03-30");
  const first = { ...policy(today), kind: "extended" as const };
  expect(
    expiring([last, policy("2028-03-31"), first, policy("2028-02-28")], today),
  ).toEqual([first, last]);
  expect(status(last, today)).toBe("Ends in 30 days");
});
it("respects the home day across New Year and DST", () => {
  const now = new Date("2026-12-31T20:00:00Z");
  const cover = policy("2026-12-31");
  expect(status(cover, calendarDay("Asia/Kolkata", now))).toBe("Expired");
  expect(status(cover, calendarDay("America/New_York", now))).toBe(
    "Ends today",
  );
  expect(daysLeft("2026-03-09", "2026-03-07")).toBe(2);
});
