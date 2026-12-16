import { z } from "zod";
import { itemRow, type Item } from "../inventory/model";
import { ownership, visitRow } from "../service/model";

const event = z.object({ asset_id: z.uuid(), created_at: z.string() });
export const expense = event.extend(
  visitRow.pick({ kind: true, cost_minor: true }).shape,
);
export const transition = event.extend({
  previous_status: itemRow.shape.status,
  next_status: itemRow.shape.status,
});

export function overview(
  items: Pick<Item, "id" | "status" | "price_minor" | "created_at" | "name">[],
  visits: z.infer<typeof expense>[],
  changes: z.infer<typeof transition>[],
) {
  const current = items.filter((i) => i.status !== "archived");
  const ids = new Set(current.map((i) => i.id));
  const costs = visits.filter((v) => ids.has(v.asset_id));
  const service = ownership(null, costs);
  const prices = current.flatMap((i) =>
    i.price_minor === null ? [] : [BigInt(i.price_minor)],
  );
  const purchases = prices.length ? prices.reduce((a, b) => a + b) : null;
  const names = new Map(items.map((i) => [i.id, i.name]));
  const recent = [
    ...items.map((i) => ({
      asset_id: i.id,
      created_at: i.created_at,
      label: "Added",
    })),
    ...visits.map((v) => ({
      ...v,
      label: v.kind === "repair" ? "Repair logged" : "Maintenance logged",
    })),
    ...changes.map((c) => ({
      ...c,
      label:
        c.next_status === "archived"
          ? "Archived"
          : c.next_status === "repair"
            ? "Repair started"
            : c.previous_status === "archived"
              ? "Restored"
              : "Repair completed",
    })),
  ]
    .filter((e) => names.has(e.asset_id))
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 5)
    .map((e) => ({ ...e, name: names.get(e.asset_id) }));
  return {
    count: current.length,
    repairCount: current.filter((i) => i.status === "repair").length,
    purchases,
    missingPrices: current.length - prices.length,
    missingCosts: service.missing,
    repairs: costs.some((v) => v.kind === "repair" && v.cost_minor !== null)
      ? service.repairs
      : null,
    maintenance: costs.some(
      (v) => v.kind === "maintenance" && v.cost_minor !== null,
    )
      ? service.maintenance
      : null,
    total:
      purchases === null && service.total === null
        ? null
        : (purchases ?? 0n) + (service.total ?? 0n),
    recent,
  };
}
