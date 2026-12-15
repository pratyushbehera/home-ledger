import { signOut } from "../actions";
import { redirect } from "next/navigation";
import { household } from "../../lib/household";
import Setup from "./setup";
export default async function Page() {
  if (await household()) redirect("/home");
  return (
    <main className="account">
      <p>HomeLedger</p>
      <h1>Create your household</h1>
      <p>INR · en-IN · Asia/Kolkata</p>
      <p>Dates appear as 15 Dec 2026.</p>
      <Setup />
      <form action={signOut}>
        <button>Sign out</button>
      </form>
    </main>
  );
}
