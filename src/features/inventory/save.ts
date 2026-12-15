"use server";
import { revalidatePath } from "next/cache";
import { clientForRequest, household } from "../../lib/household";
import { itemInput, calendarDay } from "./model";

export async function saveItem(form: FormData) {
  const home = await household();
  if (!home) return "Set up your home first.";
  const result = itemInput.safeParse(Object.fromEntries(form));
  if (!result.success) return result.error.issues[0].message;
  const { id, price_currency, ...fields } = result.data;
  if (fields.purchased_on && fields.purchased_on > calendarDay(home.timezone))
    return "Purchase date cannot be in the future.";
  if (price_currency !== home.currency)
    return "Currency has changed. Refresh before saving.";
  const values = {
    ...fields,
    price_currency: fields.price_minor === null ? null : price_currency,
  };
  const assets = (await clientForRequest(true)).from("assets");
  const operation = id
    ? assets.update(values).eq("id", id).eq("home_id", home.id)
    : assets.insert({ ...values, home_id: home.id });
  const { error } = await operation.select("id").single();
  if (error)
    return "Could not save the item. Check your room and purchase details and try again.";
  if (id) revalidatePath("/items/" + id);
  revalidatePath("/home");
  return null;
}
