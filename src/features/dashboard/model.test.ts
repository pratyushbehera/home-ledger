import { expect, it } from "vitest";
import { overview } from "./model";
const item = {
  id: "a",
  status: "repair" as const,
  name: "Fan",
  created_at: "2026-12-01",
  price_minor: 4299000,
};
const repair = {
  asset_id: "a",
  kind: "repair" as const,
  created_at: "2026-12-02",
  cost_minor: 120000,
};
it("counts each purchase once and limits expenses and events to household assets", () => {
  const data = overview(
    [item, { ...item, id: "b", price_minor: null }],
    [
      repair,
      { ...repair, kind: "maintenance", asset_id: "b", cost_minor: 85000 },
      { ...repair, cost_minor: null },
      { ...repair, asset_id: "foreign" },
    ],
    [],
  );
  expect(data).toMatchObject({
    count: 2,
    repairCount: 2,
    purchases: 4299000n,
    repairs: 120000n,
    maintenance: 85000n,
    total: 4504000n,
    missingPrices: 1,
    missingCosts: 1,
  });
  expect(data.recent).toHaveLength(5);
  expect(data.recent[0].label).toBe("Repair logged");
});
it("excludes archived purchases and visits while preserving activity", () => {
  const archived = overview([{ ...item, status: "archived" }], [repair], []);
  expect(archived.total).toBeNull();
  expect(archived.recent).toHaveLength(2);
  expect(overview([item], [repair], []).total).toBe(4419000n);
});
it("distinguishes unknown, free and partial outlay", () => {
  const unknown = { ...item, price_minor: null };
  expect(overview([unknown], [], []).total).toBeNull();
  expect(overview([unknown], [{ ...repair, cost_minor: 0 }], []).total).toBe(
    0n,
  );
  expect(overview([unknown], [repair], []).total).toBe(120000n);
});

it("orders known item totals before free and unpriced items without counting archived assets", () => {
  const result = overview(
    [
      item,
      { ...item, id: "free", price_minor: 0 },
      { ...item, id: "missing", price_minor: null },
      { ...item, id: "old", status: "archived" },
    ],
    [repair],
    [],
  );
  expect(result.breakdown.map((i) => [i.id, i.total])).toEqual([
    ["a", 4419000n],
    ["free", 0n],
    ["missing", null],
  ]);
});
