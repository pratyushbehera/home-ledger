import { redirect } from "next/navigation";
import { household, clientForRequest } from "../../lib/household";
import { signOut } from "../actions";
import { Manager } from "./manager";

export default async function Home() {
  const home = await household();
  if (!home) redirect("/setup");
  const db = await clientForRequest();
  const [rooms, items] = await Promise.all([
    db.from("rooms").select("id,name").eq("home_id", home.id).order("name"),
    db
      .from("assets")
      .select("id,name,room_id")
      .eq("home_id", home.id)
      .order("name"),
  ]);
  if (rooms.error || items.error) throw Error("Could not load home");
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
      <Manager home={home} rooms={rooms.data} items={items.data} />
      <form action={signOut}>
        <button className="primary">Sign out</button>
      </form>
    </main>
  );
}
