import { roomRow, itemRow } from "../../features/inventory/model";
import { redirect } from "next/navigation";
import { household, clientForRequest } from "../../lib/household";
import { signOut } from "../actions";
import { Manager } from "./manager";

export default async function Home() {
  const home = await household();
  if (!home) redirect("/setup");
  const db = await clientForRequest();
  const homeId = home.id;
  async function loadRows(table: "rooms" | "assets", columns: string) {
    const rows = [];
    for (let offset = 0; ; offset += 500) {
      const { data, error } = await db
        .from(table)
        .select(columns)
        .eq("home_id", homeId)
        .order("name")
        .order("id")
        .range(offset, offset + 499);
      if (error) throw Error("Could not load home");
      rows.push(...data);
      if (data.length < 500) return rows;
    }
  }
  const [rooms, items] = await Promise.all([
    loadRows("rooms", "id,name"),
    loadRows(
      "assets",
      "id,name,room_id,created_at,category,brand,model,serial,purchased_on,price_minor,retailer,condition,notes",
    ),
  ]);
  return (
    <main className="account dashboard">
      <p>HomeLedger</p>
      <div className="rounded-3xl bg-brand text-white p-6">
        <p>
          {new Intl.DateTimeFormat(home.locale, {
            dateStyle: "medium",
            timeZone: home.timezone,
          }).format(new Date())}
        </p>
        <h1 className="my-2">{home.name}</h1>
        <p>
          {home.currency} · {home.locale} · {home.timezone}
        </p>
      </div>
      <Manager
        home={home}
        rooms={roomRow.array().parse(rooms)}
        items={itemRow.array().parse(items)}
      />
      <form action={signOut}>
        <button className="primary">Sign out</button>
      </form>
    </main>
  );
}
