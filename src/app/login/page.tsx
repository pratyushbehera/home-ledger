import { redirect } from "next/navigation";
import { clientForRequest } from "../../lib/household";
import Login from "./login";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  const client = await clientForRequest();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (user) redirect("/home");
  return <Login deleted={(await searchParams).deleted === "account"} />;
}
