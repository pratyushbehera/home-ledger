"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clientForRequest } from "../lib/household";

export async function authenticate(
  previous: { email: string; message: string },
  form: FormData,
) {
  const email = z
    .email()
    .max(254)
    .safeParse(previous.email || String(form.get("email")).trim());
  if (!email.success)
    return { email: "", message: "Enter a valid email address." };
  const client = await clientForRequest(true);
  if (!previous.email || form.get("intent") === "resend") {
    const { error } = await client.auth.signInWithOtp({ email: email.data });
    return {
      email: email.data,
      message: error
        ? "Unable to send a code. Wait a minute and try again."
        : "Check your email. The code expires in 10 minutes.",
    };
  }
  const token = z
    .string()
    .regex(/^\d{6}$/)
    .safeParse(form.get("code"));
  if (token.success) {
    const { error } = await client.auth.verifyOtp({
      email: email.data,
      token: token.data,
      type: "email",
    });
    if (!error) redirect("/home");
  }
  return {
    email: email.data,
    message: "Invalid or expired code. Try again or request a new code.",
  };
}

export async function createHome(_: string, form: FormData) {
  const client = await clientForRequest(true);
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/login");
  const name = z.string().trim().min(1).max(80).safeParse(form.get("name"));
  if (!name.success) return "Enter a name of 1 to 80 characters.";
  const { error } = await client.from("homes").insert({ name: name.data });
  if (error && error.code !== "23505")
    return "Could not save your home. Please try again.";
  redirect("/home");
}

export async function signOut() {
  const client = await clientForRequest(true);
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) throw new Error("Could not sign out. Retry.");
  redirect("/login");
}
