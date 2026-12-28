import { uploadMiB } from "../../../../features/vault/limits";
import { z } from "zod";
import { createHash } from "node:crypto";
import { clientForRequest } from "../../../../lib/household";
import { vaultServer, recoverSlots } from "../../../../features/vault/storage";
import { validate } from "../../../../features/vault/validate";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };
const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};
const reply = (status: number, message: string) =>
  Response.json({ message }, { status, headers: privateHeaders });
const missing = () => reply(404, "File unavailable.");
const retry = () =>
  reply(503, "Storage unavailable. Retry with the same file.");

async function access(request: Request, context: Context) {
  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) return;
  if (
    request.method !== "GET" &&
    (request.headers.get("x-vault") !== "1" ||
      !process.env.APP_ORIGIN ||
      request.headers.get("origin") !== process.env.APP_ORIGIN)
  )
    return;
  const db = await clientForRequest();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return;
  const { data } = await db
    .from("assets")
    .select("home_id")
    .eq("id", id)
    .maybeSingle();
  if (!data) return;
  const { data: allowed, error } = await db.rpc("take_vault_slot", {
    h: data.home_id,
    op: request.method === "GET" ? "read" : "write",
  });
  if (error) return reply(503, "Vault temporarily unavailable. Please retry.");
  if (allowed !== true)
    return Response.json(
      { message: "Too many file requests. Retry in a minute." },
      { status: 429, headers: { ...privateHeaders, "Retry-After": "60" } },
    );
  return { home: data.home_id as string, asset: id, db };
}

export async function POST(request: Request, context: Context) {
  const scope = await access(request, context);
  if (scope instanceof Response) return scope;
  if (!scope) return missing();
  const { home, asset } = scope;
  const requestId = request.headers.get("x-request-id");
  const kind = request.headers.get("x-kind");
  const mime = request.headers.get("content-type") ?? "";
  if (
    !z.uuid().safeParse(requestId).success ||
    !kind ||
    !["Invoice", "Warranty", "Photo"].includes(kind)
  )
    return reply(400, "Check document type.");
  const size = Number(request.headers.get("content-length"));
  if (
    !Number.isSafeInteger(size) ||
    size < 1 ||
    size > uploadMiB() * 1024 * 1024
  )
    return reply(413, "Choose a file up to " + uploadMiB() + " MiB.");
  let bytes: Buffer;
  try {
    const payload = Buffer.from(await request.arrayBuffer());
    if (payload.length !== size)
      return reply(400, "Incomplete upload. Retry the file.");
    bytes = await validate(payload, mime);
  } catch {
    return reply(
      415,
      "Choose a valid JPEG, PNG or plain PDF without encryption, links or forms.",
    );
  }
  const admin = vaultServer();
  try {
    await recoverSlots(admin, home, asset);
  } catch {
    return retry();
  }
  const digest = createHash("sha256").update(bytes).digest("hex");
  const { data: doc, error } = await admin
    .rpc("reserve_document", {
      h: home,
      a: asset,
      r: requestId,
      k: kind,
      m: mime,
      b: bytes.length,
      d: digest,
    })
    .single<{ id: string; state: string }>();
  if (error?.code === "P0001")
    return reply(409, "Five files per item. Remove a file first.");
  if (error?.code === "23514")
    return reply(409, "Select the file again to start a new upload.");
  if (!doc || error) return retry();
  if (doc.state === "ready") return reply(200, "File saved.");
  const storage = admin.storage.from("vault");
  const path = home + "/" + asset + "/" + doc.id;
  const uploaded = await storage.upload(path, bytes, {
    contentType: mime,
    upsert: false,
    cacheControl: "0",
  });
  if (uploaded.error) {
    // A lost response can leave the validated bytes in place. Never overwrite them.
    const existing = await storage.download(path);
    if (
      !existing.data ||
      createHash("sha256")
        .update(Buffer.from(await existing.data.arrayBuffer()))
        .digest("hex") !== digest
    )
      return retry();
  }
  const ready = await admin
    .from("documents")
    .update({ state: "ready", changed_at: new Date().toISOString() })
    .eq("id", doc.id)
    .eq("state", "pending")
    .select("id")
    .maybeSingle();
  if (!ready.data) return retry();
  return reply(201, "File saved.");
}

export async function GET(request: Request, context: Context) {
  const scope = await access(request, context);
  if (scope instanceof Response) return scope;
  const query = new URL(request.url).searchParams;
  const id = query.get("file");
  if (!scope || !z.uuid().safeParse(id).success) return missing();
  const { db, home, asset } = scope;
  const { data: doc } = await db
    .from("documents")
    .select("id,mime,kind")
    .eq("home_id", home)
    .eq("asset_id", asset)
    .eq("id", id)
    .maybeSingle();
  if (!doc) return missing();
  const { data } = await vaultServer()
    .storage.from("vault")
    .download(home + "/" + asset + "/" + doc.id);
  if (!data) return missing();
  const pdf = doc.mime === "application/pdf";
  const extension = pdf ? "pdf" : doc.mime === "image/png" ? "png" : "jpg";
  const disposition = pdf || query.has("download") ? "attachment" : "inline";
  return new Response(data.stream(), {
    headers: {
      ...privateHeaders,
      "Content-Type": doc.mime,
      "Content-Disposition":
        disposition +
        '; filename="' +
        doc.kind +
        "-" +
        doc.id.slice(0, 8) +
        "." +
        extension +
        '"',
      "Content-Security-Policy":
        "default-src 'none'; frame-ancestors 'none'; sandbox",
    },
  });
}

export async function DELETE(request: Request, context: Context) {
  const scope = await access(request, context);
  if (scope instanceof Response) return scope;
  const id = new URL(request.url).searchParams.get("file");
  if (!scope || !z.uuid().safeParse(id).success) return missing();
  const { home, asset } = scope;
  const admin = vaultServer();
  const { data: doc } = await admin
    .from("documents")
    .update({ state: "deleting", changed_at: new Date().toISOString() })
    .eq("home_id", home)
    .eq("asset_id", asset)
    .eq("id", id)
    .in("state", ["ready", "deleting"])
    .select("id")
    .maybeSingle();
  if (!doc) return missing();
  const removed = await admin.storage
    .from("vault")
    .remove([home + "/" + asset + "/" + doc.id]);
  if (removed.error)
    return reply(503, "Could not remove the file. Retry deletion.");
  const result = await admin
    .from("documents")
    .delete()
    .eq("id", doc.id)
    .eq("state", "deleting");
  return result.error
    ? reply(503, "Retry deletion.")
    : reply(200, "File removed.");
}
