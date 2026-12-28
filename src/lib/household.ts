import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { session } from "./session";

export async function clientForRequest(writable = false) {
  if (
    writable &&
    (!process.env.APP_ORIGIN ||
      (await headers()).get("origin") !== process.env.APP_ORIGIN)
  ) {
    throw new Error("Request origin does not match this deployment.");
  }
  const jar = await cookies();
  return session({
    getAll: () => jar.getAll(),
    setAll(changes) {
      if (writable)
        for (const { name, value, options } of changes)
          jar.set(name, value, options);
    },
  });
}

export async function household() {
  const client = await clientForRequest();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");
  const { data, error } = await client
    .from("homes")
    .select("id,name,currency,currency_locked,locale,timezone")
    .eq("owner_id", user.id)
    .maybeSingle();
  if (error) throw new Error("Unable to load household");
  return data;
}
