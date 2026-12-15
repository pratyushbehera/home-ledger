"use client";
import { useActionState } from "react";
import { createHome } from "../actions";
export default function Setup() {
  const [error, submit, pending] = useActionState(createHome, "");
  return (
    <form action={submit}>
      <label>
        Household name
        <input name="name" maxLength={80} required placeholder="My home" />
      </label>
      <p role="alert">{error}</p>
      <button className="primary" disabled={pending}>
        {pending ? "Saving…" : "Create home"}
      </button>
    </form>
  );
}
