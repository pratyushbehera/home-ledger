import type { clientForRequest } from "./household";
export async function loadRows(
  db: Awaited<ReturnType<typeof clientForRequest>>,
  homeId: string,
  table: "rooms" | "assets" | "lifecycle" | "warranties" | "tasks" | "services",
  columns: string,
  assetId?: string,
) {
  const sortColumn = {
    rooms: "name",
    assets: "name",
    lifecycle: "version",
    warranties: "ends_on",
    tasks: "due_on",
    services: "performed_on",
  };
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const query = db
      .from(table)
      .select(columns)
      .eq("home_id", homeId)
      .order(sortColumn[table], { ascending: table !== "services" })
      .order("id")
      .range(offset, offset + 499);
    if (table === "tasks") query.eq("state", "open");
    if (assetId) query.eq("asset_id", assetId);
    const { data, error } = await query;
    if (error) throw Error("Could not load home");
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}
