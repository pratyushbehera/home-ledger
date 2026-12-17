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
      <p>
        Start with a name for your home. You can change these preferences later.
      </p>
      <Setup />
      <form action={signOut}>
        <button>Sign out</button>
      </form>
    </main>
  );
}
