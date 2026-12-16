"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { household, clientForRequest } from "../../lib/household";
import { calendarDay, price, currencies } from "../inventory/model";

const date = z.iso.date().refine((d) => !d.startsWith("0000"));
const label = z
  .string()
  .trim()
  .min(1, "Enter a task or service name.")
  .max(100);
const change = z.discriminatedUnion("action", [
  z.object({ action: z.literal("add"), label, due: date }),
  z.object({ action: z.literal("reschedule"), task: z.uuid(), due: date }),
  z.object({ action: z.literal("cancel"), task: z.uuid() }),
  z.object({
    action: z.literal("record"),
    label,
    request_key: z.uuid(),
    work_kind: z.enum(["maintenance", "repair"]),
    performed: date,
    currency_code: z.enum(currencies),
    amount: price,
    vendor: z.string().trim().max(120),
    memo: z.string().trim().max(2000),
    task: z.uuid().optional(),
    edit_id: z.uuid().optional(),
    receipt: z.union([z.uuid(), z.literal("")]),
    next_due: z.union([date, z.literal("")]).optional(),
  }),
]);
export async function saveService(form: FormData) {
  const home = await household();
  if (!home) return "Set up a household first.";
  const id = z.uuid().safeParse(form.get("target"));
  const parsed = change.safeParse(Object.fromEntries(form));
  if (!id.success) return "Invalid asset.";
  if (!parsed.success) return parsed.error.issues[0].message;
  const target = id.data;
  const db = await clientForRequest(true);
  const { data: item } = await db
    .from("assets")
    .select("purchased_on,status")
    .eq("home_id", home.id)
    .eq("id", target)
    .maybeSingle();
  if (!item || item.status === "archived")
    return "Item unavailable. Refresh this passport.";
  const data = parsed.data;
  if (data.action === "record") {
    if (
      data.performed > calendarDay(home.timezone) ||
      (item.purchased_on && data.performed < item.purchased_on)
    )
      return "Use a service date between purchase and today.";
    if (data.next_due && data.next_due <= data.performed)
      return "Next service must be after this visit.";
    if (data.currency_code !== home.currency)
      return "Currency changed. Refresh before recording a cost.";
    const { error } = await db.rpc("record_service", {
      target,
      request_key: data.request_key,
      work_kind: data.work_kind,
      label: data.label,
      performed: data.performed,
      currency_code: data.currency_code,
      amount: data.amount,
      vendor: data.vendor || null,
      memo: data.memo || null,
      receipt: data.receipt || null,
      task: data.task ?? null,
      next_due: data.next_due || null,
      edit_id: data.edit_id ?? null,
    });
    if (error)
      return "Could not record this visit. Refresh and check the history before retrying.";
  } else {
    const { error } = await db.rpc("schedule_task", {
      target,
      action: data.action,
      task: data.action === "add" ? null : data.task,
      label: data.action === "add" ? data.label : null,
      due: data.action === "cancel" ? null : data.due,
    });
    if (error) return "Could not change the schedule. Refresh and try again.";
  }
  revalidatePath("/home");
  revalidatePath("/items/" + target);
  return null;
}
