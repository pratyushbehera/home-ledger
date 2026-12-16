"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { household, clientForRequest } from "../../lib/household";
import { coverage } from "./model";

const text = (length: number) =>
  z
    .string()
    .trim()
    .max(length)
    .transform((v) => v || null);
const fields = coverage.extend({
  provider: text(120),
  contact: text(160),
  reference: text(100),
});
const target = coverage
  .pick({ asset_id: true, kind: true })
  .extend({
    id: z.union([z.uuid(), z.literal("")]),
    intent: z.enum(["save", "remove"]),
  });

export async function changeWarranty(form: FormData) {
  const home = await household();
  if (!home) return "Set up your home first.";
  const values = Object.fromEntries(form);
  const parsed = target.safeParse(values);
  if (!parsed.success) return "Invalid warranty. Refresh the passport.";
  const { asset_id, kind, id, intent } = parsed.data;
  const db = await clientForRequest(true);
  const { data: asset } = await db
    .from("assets")
    .select("id")
    .eq("home_id", home.id)
    .eq("id", asset_id)
    .maybeSingle();
  if (!asset) return "Item unavailable.";
  const table = db.from("warranties");
  const filter = { home_id: home.id, asset_id, kind, id };
  let operation;
  if (intent === "remove") {
    if (!id) return "Warranty unavailable.";
    operation = table.delete().match(filter);
  } else {
    const input = fields.safeParse({
      ...values,
      starts_on: values.starts_on || null,
    });
    if (!input.success)
      return "Enter a valid end date and check the other fields.";
    const { provider, contact, reference, starts_on, ends_on } = input.data;
    if (starts_on && starts_on > ends_on)
      return "End date must be on or after the start date.";
    const changes = { provider, contact, reference, starts_on, ends_on };
    operation = id
      ? table.update(changes).match(filter)
      : table.insert({ ...changes, home_id: home.id, asset_id, kind });
  }
  const { error } = await operation.select("id").single();
  if (error)
    return "Could not update coverage. Refresh this passport and try again.";
  revalidatePath("/items/" + asset_id);
  revalidatePath("/home");
  return null;
}
