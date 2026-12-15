import { expect, it } from "vitest";
import { price, calendarDay, selectItems, type Item } from "./model";
it("preserves unknown, zero and paise without rounding", () => {
  expect(
    ["", "0", "0.29", "12.5", "999999999999.99"].map((s) => price.parse(s)),
  ).toEqual([null, 0, 29, 1250, 99999999999999]);
  for (const s of ["-1", "1.005", "1e2", "1000000000000"])
    expect(price.safeParse(s).success).toBe(false);
});
it("uses the household calendar day", () => {
  const now = new Date("2026-12-15T20:00:00Z");
  expect(calendarDay("Asia/Kolkata", now)).toBe("2026-12-16");
  expect(calendarDay("America/New_York", now)).toBe("2026-12-15");
});
it("combines case-insensitive search with filters and stable ordering", () => {
  const first: Item = {
    name: "Fan",
    id: "1",
    status: "active",
    lifecycle_version: 0,
    created_at: "2026-01-01",
    room_id: "1",
    brand: "Breeze",
    model: "Cool",
    serial: "SN-ABC",
    category: "Air",
    condition: null,
    notes: null,
    price_minor: null,
    purchased_on: null,
    retailer: null,
  };
  const second = {
    ...first,
    name: "Fan 2",
    id: "2",
    room_id: null,
    created_at: "2026-12-01",
  };
  const filter = { room: "", category: "", query: "", order: "newest" };
  const select = (overrides: Partial<typeof filter>) =>
    selectItems(
      [first, second],
      new Map([["1", "Den"]]),
      { ...filter, ...overrides },
      "en-IN",
    );
  expect(select({})).toEqual([second, first]);
  expect(select({ order: "name" })).toEqual([first, second]);
  for (const query of ["FAN", "BReeZE", "cool", " sn-abc ", "den"])
    expect(select({ query, category: "Air", room: "1" })).toEqual([first]);
  expect(select({ category: "Water" })).toEqual([]);
});
