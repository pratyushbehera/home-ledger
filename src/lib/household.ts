import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { session } from "./session";

export async function clientForRequest(writable = false) {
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
