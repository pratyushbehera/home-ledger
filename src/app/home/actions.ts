"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { clientForRequest, household } from "../../lib/household";

const name = z.string().trim().min(1).max(80);
const room_id = z.union([z.uuid(), z.literal("").transform(() => null)]);
const change = z.discriminatedUnion("intent", [
  z.object({
    intent: z.literal("preferences"),
    name,
    locale: z.enum(["en-IN", "en-US", "en-GB"]),
    timezone: z.enum([
      "Asia/Kolkata",
      "Europe/London",
      "America/New_York",
      "UTC",
    ]),
  }),
  z.object({ intent: z.literal("room"), name }),
  z.object({ intent: z.literal("rename"), id: z.uuid(), name }),
  z.object({ intent: z.literal("remove"), id: z.uuid() }),
  z.object({ intent: z.literal("item"), name, room_id }),
  z.object({ intent: z.literal("move"), id: z.uuid(), room_id }),
]);

export async function save(_: string, form: FormData) {
  const home = await household();
  if (!home) return "Set up your home first.";
  const result = change.safeParse(Object.fromEntries(form));
  if (!result.success)
    return "Check your selection and enter a name of 1–80 characters.";
  const data = result.data;
  const db = await clientForRequest(true);
  const rooms = db.from("rooms"),
    assets = db.from("assets");
  const home_id = home.id;
  function mutation() {
    switch (data.intent) {
      case "preferences":
        return db
          .from("homes")
          .update({
            name: data.name,
            locale: data.locale,
            timezone: data.timezone,
          })
          .eq("id", home_id);
      case "room":
        return rooms.insert({ home_id, name: data.name });
      case "rename":
        return rooms
          .update({ name: data.name })
          .eq("home_id", home_id)
          .eq("id", data.id);
      case "remove":
        return rooms.delete().eq("home_id", home_id).eq("id", data.id);
      case "item":
        return assets.insert({
          home_id,
          name: data.name,
          room_id: data.room_id,
        });
      case "move":
        return assets
          .update({ room_id: data.room_id })
          .eq("home_id", home_id)
          .eq("id", data.id);
    }
  }
  const { error } = await mutation().select("id").single();
  if (error?.code === "23505") return "That room already exists.";
  if (error?.code === "23514")
    return "Choose a different name. Unassigned is reserved.";
  if (error) return "Could not save. Refresh and try again.";
  revalidatePath("/home");
  return "Saved.";
}
