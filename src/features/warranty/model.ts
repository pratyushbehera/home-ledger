import { z } from "zod";

export const kinds = ["standard", "extended"] as const;
export const titles = { standard: "Standard", extended: "Extended" };
const day = z.iso.date().refine((s) => !s.startsWith("0000"));
export const coverage = z.object({
  asset_id: z.uuid(),
  kind: z.enum(kinds),
  starts_on: day.nullable(),
  ends_on: day,
});
export const warranty = coverage.extend({
  id: z.uuid(),
  provider: z.string().nullable(),
  contact: z.string().nullable(),
  reference: z.string().nullable(),
});
export type Warranty = z.infer<typeof warranty>;
type Coverage = z.infer<typeof coverage>;
export const columns = "asset_id,kind,starts_on,ends_on";
export const details = columns + ",id,provider,contact,reference";
export function daysLeft(end: string, today: string) {
  return (Date.parse(end) - Date.parse(today)) / 86400000;
}
export function status(
  record: Pick<Coverage, "starts_on" | "ends_on"> | undefined,
  today: string,
) {
  if (!record) return "Unknown";
  const days = daysLeft(record.ends_on, today);
  if (days < 0) return "Expired";
  if (record.starts_on && record.starts_on > today) return "Upcoming";
  if (days === 0) return "Ends today";
  if (days === 1) return "Ends tomorrow";
  return days <= 30 ? "Ends in " + days + " days" : "Active";
}
export function expiring(records: Coverage[], today: string) {
  return records
    .filter((r) => {
      const days = daysLeft(r.ends_on, today);
      return days >= 0 && days <= 30;
    })
    .sort((a, b) => a.ends_on.localeCompare(b.ends_on));
}
