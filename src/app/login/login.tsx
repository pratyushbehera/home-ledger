"use client";
import Link from "next/link";
import { useActionState } from "react";
import { authenticate } from "../actions";

export default function Login({ deleted = false }: { deleted?: boolean }) {
  const [{ email, message }, submit, pending] = useActionState(authenticate, {
    email: "",
    message: "",
  });
  return (
    <main className="account">
      <p>HomeLedger</p>
      {deleted && <p>Account and household permanently deleted.</p>}
      <h1>{email ? "Enter your code" : "Sign in or join"}</h1>
      {!email && (
        <p className="text-muted">
          Enter your email to get a one-time sign-in code.
        </p>
      )}
      <form action={submit}>
        {email ? (
          <>
            <p>{email}</p>
            <label>
              Sign-in code (6 or 8 digits)
              <input
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="([0-9]{6}|[0-9]{8})"
                required
              />
            </label>
          </>
        ) : (
          <label>
            Email address
            <input name="email" type="email" autoComplete="email" required />
          </label>
        )}
        <p role="status">{message}</p>
        <button className="primary" disabled={pending}>
          {pending ? "Please wait…" : email ? "Verify code" : "Send code"}
        </button>
        {email && (
          <>
            <button
              name="intent"
              value="resend"
              formNoValidate
              disabled={pending}
            >
              Resend code
            </button>
            <a href="/login">Use another email</a>
          </>
        )}
      </form>
      {!email && (
        <Link className="block" href="/">
          Try the read-only demo
        </Link>
      )}
    </main>
  );
}
