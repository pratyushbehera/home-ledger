"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { household, clientForRequest } from "../../lib/household";
import { reasons, states } from "./history";

const input = z.object({
  target: z.uuid(),
  expected_version: z.coerce.number().int().nonnegative(),
  destination: z.enum(states),
  archive_reason: z.enum(reasons).optional(),
  archive_date: z.iso.date().optional(),
});

export async function transition(_: string, form: FormData) {
  const home = await household();
  if (!home) return "Set up a home first.";
  const args = input.safeParse(Object.fromEntries(form));
  if (!args.success) return "Check the reason and date.";
  const db = await clientForRequest(true);
  const { error } = await db.rpc("transition_asset", args.data);
  if (error?.code === "23514")
    return "Choose a date from the purchase or latest status change through today.";
  if (error)
    return "Could not change status. Refresh the passport and try again.";
  revalidatePath("/home");
  revalidatePath("/items/" + args.data.target);
  return "Status updated.";
}
