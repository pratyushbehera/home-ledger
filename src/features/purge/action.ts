"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { clientForRequest } from "../../lib/household";
import { vaultServer } from "../vault/storage";
import { recentOtp } from "./fresh";

const target = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("item"),
    asset: z.uuid(),
    version: z.coerce.number().int().positive(),
    confirm: z.literal("DELETE ITEM"),
  }),
  z.object({
    kind: z.literal("account"),
    confirm: z.literal("DELETE ACCOUNT"),
  }),
]);
const retry =
  "Deletion incomplete. Some files may already be gone. Retry here to finish.";
export async function purge(_: string, form: FormData) {
  const parsed = target.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Enter the confirmation exactly as shown.";
  const input = parsed.data;
  const db = await clientForRequest(true);
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/login");
  const { data: home } = await db
    .from("homes")
    .select("id")
    .eq("owner_id", user.id)
    .single();
  if (!home || home.id !== form.get("home")) return "Household unavailable.";
  if (input.kind === "account") {
    const { data } = await db.auth.getClaims();
    if (data?.claims.sub !== user.id || !recentOtp(data.claims.amr))
      return "Sign out and sign in with a new email code. Confirm deletion within ten minutes.";
  }
  const admin = vaultServer();
  const args = {
    actor: user.id,
    h: home.id,
    a: input.kind === "item" ? input.asset : null,
  };
  try {
    const start = await admin.rpc("begin_purge", {
      ...args,
      expected: input.kind === "item" ? input.version : null,
    });
    if (start.error)
      return start.error.code === "P0001"
        ? "An upload is pending. Finish or retry the upload first. Interrupted uploads expire after 24 hours."
        : "Unable to start deletion. Refresh and check the record.";
    // Drain bounded batches without offsets. Only delete metadata after Storage confirms removal.
    for (let batch = 0; batch < 20; batch++) {
      const query = admin
        .from("documents")
        .select("id,asset_id")
        .eq("home_id", home.id)
        .eq("state", "deleting")
        .limit(50);
      if (args.a) query.eq("asset_id", args.a);
      const { data: docs, error } = await query;
      if (error) return retry;
      if (!docs.length) break;
      const removed = await admin.storage
        .from("vault")
        .remove(docs.map((d) => [home.id, d.asset_id, d.id].join("/")));
      if (removed.error) return retry;
      const result = await admin
        .from("documents")
        .delete()
        .eq("home_id", home.id)
        .eq("state", "deleting")
        .in(
          "id",
          docs.map((d) => d.id),
        );
      if (result.error) return retry;
    }
    if ((await admin.rpc("finish_purge", args)).error) return retry;
    if (input.kind === "account") {
      if ((await admin.auth.admin.deleteUser(user.id)).error) return retry;
      await db.auth.signOut({ scope: "local" });
    }
  } catch {
    return retry;
  }
  revalidatePath("/home");
  redirect(
    input.kind === "item"
      ? "/home?view=assets&deleted=item"
      : "/login?deleted=account",
  );
}
