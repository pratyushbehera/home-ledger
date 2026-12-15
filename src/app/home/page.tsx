import { redirect } from "next/navigation";
import { household } from "../../lib/household";
import { signOut } from "../actions";

export default async function Home() {
  const home = await household();
  if (!home) redirect("/setup");
  return (
    <main className="account">
      <p>HomeLedger</p>
      <h1>{home.name}</h1>
      <p>
        {home.currency} · {home.locale} · {home.timezone}
      </p>
      <p>No items yet.</p>
      <form action={signOut}>
        <button className="primary">Sign out</button>
      </form>
    </main>
  );
}
