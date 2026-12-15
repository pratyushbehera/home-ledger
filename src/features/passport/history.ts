import { z } from "zod";
import { calendarDay, type Item } from "../inventory/model";

export const reasons = [
  "sold",
  "donated",
  "disposed",
  "lost",
  "other",
] as const;
export const states = ["active", "repair", "archived"] as const;
export const labels = {
  active: "Active",
  repair: "Under repair",
  archived: "Archived",
};
export const eventRow = z.object({
  version: z.number().int(),
  previous_status: z.enum(states),
  next_status: z.enum(states),
  effective_on: z.iso.date(),
  reason: z.enum(reasons).nullable(),
});

export function timeline(
  item: Pick<Item, "created_at" | "purchased_on">,
  events: z.infer<typeof eventRow>[],
  zone: string,
) {
  const entries = events.map((event) => ({
    date: event.effective_on,
    title:
      event.next_status === "archived"
        ? "Archived · " + event.reason
        : event.next_status === "repair"
          ? "Repair started"
          : event.previous_status === "archived"
            ? "Restored"
            : "Repair completed",
    order: event.version,
  }));
  entries.push({
    date: calendarDay(zone, new Date(item.created_at)),
    title: "Added to HomeLedger",
    order: 0,
  });
  if (item.purchased_on)
    entries.push({ date: item.purchased_on, title: "Purchased", order: -1 });
  return entries.sort(
    (a, b) => b.date.localeCompare(a.date) || b.order - a.order,
  );
}
