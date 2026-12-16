import { expect, it } from "vitest";
import { dueLabel, ownership, formatAmount } from "./model";
it("compares due days across leap day", () => {
  expect(dueLabel("2028-02-28", "2028-02-29")).toBe("Overdue");
  expect(dueLabel("2028-02-29", "2028-02-29")).toBe("Due today");
  expect(dueLabel("2028-03-01", "2028-02-29")).toBe("Due tomorrow");
  expect(dueLabel("2028-03-30", "2028-02-29")).toBe("Due in 30 days");
});
it("preserves unknown versus zero and excludes missing amounts", () => {
  expect(ownership(null, []).total).toBeNull();
  expect(ownership(0, []).total).toBe(0n);
  expect(
    ownership(null, [
      { kind: "repair", cost_minor: 85000 },
      { kind: "maintenance", cost_minor: null },
    ]),
  ).toEqual({ repairs: 85000n, maintenance: 0n, missing: 1, total: 85000n });
});
it("adds purchase, service and repair costs exactly in minor units", () => {
  const result = ownership(4299000, [
    { kind: "maintenance", cost_minor: 20001 },
    { kind: "repair", cost_minor: 100000 },
  ]);
  expect(result.total).toBe(4419001n);
  expect(
    formatAmount(
      new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }),
      result.total,
    ),
  ).toBe("₹44,190.01");
});
