import type { clientForRequest } from "./household";
export async function loadRows(
  db: Awaited<ReturnType<typeof clientForRequest>>,
  homeId: string,
  table: "rooms" | "assets" | "lifecycle" | "warranties",
  columns: string,
  assetId?: string,
) {
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const query = db
      .from(table)
      .select(columns)
      .eq("home_id", homeId)
      .order(
        table === "lifecycle"
          ? "version"
          : table === "warranties"
            ? "ends_on"
            : "name",
      )
      .order("id")
      .range(offset, offset + 499);
    if (assetId) query.eq("asset_id", assetId);
    const { data, error } = await query;
    if (error) throw Error("Could not load home");
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}
