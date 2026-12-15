import { z } from "zod";

export const currencies = ["INR", "USD", "GBP", "EUR"] as const;
export const roomRow = z.object({ id: z.uuid(), name: z.string() });
export type Room = z.infer<typeof roomRow>;
export type Home = Room & {
  currency: string;
  currency_locked: boolean;
  locale: string;
  timezone: string;
};
const text = z.string().nullable();
export const itemRow = roomRow.extend({
  status: z.enum(["active", "repair", "archived"]),
  lifecycle_version: z.number().int(),
  room_id: z.uuid().nullable(),
  created_at: z.string(),
  price_minor: z.number().int().nonnegative().nullable(),
  purchased_on: z.iso.date().nullable(),
  category: text,
  brand: text,
  model: text,
  serial: text,
  retailer: text,
  condition: text,
  notes: text,
});
export type Item = z.infer<typeof itemRow>;
export function calendarDay(timeZone: string, now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export const price = z
  .string()
  .trim()
  .regex(
    /^(?:\d{1,12}(?:\.\d{1,2})?)?$/,
    "Enter a non-negative price with up to 12 digits and two decimal places.",
  )
  .transform((value) => {
    if (!value) return null;
    const [whole, part = ""] = value.split(".");
    return Number(whole) * 100 + Number(part.padEnd(2, "0"));
  });
const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null);
export const itemInput = z.object({
  id: z.union([z.uuid(), z.literal("")]),
  name: z.string().trim().min(1, "Enter an item name.").max(80),
  room_id: z.union([z.uuid(), z.literal("").transform(() => null)]),
  category: optional(80),
  brand: optional(80),
  model: optional(120),
  serial: optional(120),
  retailer: optional(120),
  condition: optional(40),
  notes: optional(2000),
  purchased_on: z
    .union([z.iso.date(), z.literal("")])
    .transform((value) => value || null),
  price_minor: price,
  price_currency: z.enum(currencies),
});

export function selectItems(
  items: Item[],
  rooms: Map<string, string>,
  filters: { query: string; category: string; room: string; order: string },
  locale: string,
) {
  const { room, category, order } = filters;
  const query = filters.query.trim().toLowerCase();
  return items
    .filter(
      (item) =>
        (!room || (item.room_id ?? "none") === room) &&
        (!category || item.category === category) &&
        [
          item.name,
          item.brand,
          item.model,
          item.serial,
          rooms.get(item.room_id ?? "") ?? "Unassigned",
        ].some((value) => value?.toLowerCase().includes(query)),
    )
    .sort((a, b) =>
      order === "newest"
        ? Date.parse(b.created_at) - Date.parse(a.created_at)
        : a.name.localeCompare(b.name, locale, {
            numeric: true,
            sensitivity: "base",
          }),
    );
}
