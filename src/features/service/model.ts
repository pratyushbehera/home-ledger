import { z } from "zod";
import { daysLeft } from "../warranty/model";

export const taskRow = z.object({
  id: z.uuid(),
  asset_id: z.uuid(),
  title: z.string(),
  due_on: z.iso.date(),
});
export type Task = z.infer<typeof taskRow>;
export const visitRow = z.object({
  id: z.uuid(),
  title: z.string(),
  kind: z.enum(["maintenance", "repair"]),
  performed_on: z.iso.date(),
  cost_minor: z.number().int().nonnegative().nullable(),
  provider: z.string().nullable(),
  notes: z.string().nullable(),
  receipt_id: z.uuid().nullable(),
});
export type Visit = z.infer<typeof visitRow>;
export const taskFields = "id,asset_id,title,due_on";
export const visitFields =
  "id,title,kind,performed_on,cost_minor,provider,notes,receipt_id";
export function dueLabel(due: string, today: string) {
  const days = daysLeft(due, today);
  if (days < 0) return "Overdue";
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return "Due in " + days + " days";
}

export function ownership(
  price: number | null,
  visits: Pick<Visit, "kind" | "cost_minor">[],
) {
  let repairs = 0n,
    maintenance = 0n,
    missing = 0;
  for (const entry of visits) {
    if (entry.cost_minor === null) {
      missing++;
      continue;
    }
    if (entry.kind === "repair") repairs += BigInt(entry.cost_minor);
    else maintenance += BigInt(entry.cost_minor);
  }
  return {
    repairs,
    maintenance,
    missing,
    total:
      price === null && missing === visits.length
        ? null
        : BigInt(price ?? 0) + repairs + maintenance,
  };
}

// Supported currencies have two fractional digits. Keep large sums exact.
export function formatAmount(format: Intl.NumberFormat, minor: bigint | null) {
  if (minor === null) return "Unknown";
  return format
    .formatToParts(minor / 100n)
    .map((p) =>
      p.type === "fraction" ? String(minor % 100n).padStart(2, "0") : p.value,
    )
    .join("");
}
