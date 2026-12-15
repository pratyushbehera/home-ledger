import { it, expect } from "vitest";
import { timeline } from "./history";

it("keeps same-day transitions in newest-first order using household dates", () => {
  const day = "2026-12-15";
  const result = timeline(
    { created_at: "2026-12-14T20:00:00Z", purchased_on: day },
    [
      {
        version: 1,
        previous_status: "active",
        next_status: "repair",
        effective_on: day,
        reason: null,
      },
      {
        version: 2,
        previous_status: "repair",
        next_status: "archived",
        effective_on: day,
        reason: "sold",
      },
      {
        version: 3,
        previous_status: "archived",
        next_status: "active",
        effective_on: day,
        reason: null,
      },
    ],
    "Asia/Kolkata",
  );
  expect(result.map((e) => e.title)).toEqual([
    "Restored",
    "Archived · sold",
    "Repair started",
    "Added to HomeLedger",
    "Purchased",
  ]);
  expect(result.every((e) => e.date === day)).toBe(true);
});
it("does not invent a purchase for an undated item", () => {
  expect(
    timeline(
      { created_at: "2026-12-15T12:00:00Z", purchased_on: null },
      [],
      "UTC",
    ),
  ).toHaveLength(1);
});
