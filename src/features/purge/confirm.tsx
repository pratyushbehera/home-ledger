"use client";
import { useActionState } from "react";
import { purge } from "./action";
export function ConfirmDelete({
  homeId,
  item,
}: {
  homeId: string;
  item?: { id: string; version: number };
}) {
  const [message, submit, pending] = useActionState(purge, "");
  const kind = item ? "item" : "account";
  const phrase = "DELETE " + kind.toUpperCase();
  return (
    <section>
      <h2>Permanent deletion</h2>
      <details>
        <summary className="text-late">Delete {kind} permanently</summary>
        <form action={submit}>
          <p>
            {item
              ? "This removes this archived item, its files, warranties, tasks, expenses and history."
              : "This removes your sign-in, entire household, all items, files and service records. Sign in with an email code within ten minutes before confirming."}{" "}
            Deletion cannot be undone. Once started, changes are locked until
            cleanup finishes.
          </p>
          <input type="hidden" name="home" value={homeId} />
          <input type="hidden" name="kind" value={kind} />
          {item && (
            <>
              <input type="hidden" name="asset" value={item.id} />
              <input type="hidden" name="version" value={item.version} />
            </>
          )}
          <label>
            Type {phrase} to confirm
            <input
              name="confirm"
              required
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <button
            disabled={pending}
            className="bg-late rounded-xl font-semibold text-white"
          >
            {pending ? "Deleting…" : "Permanently delete " + kind}
          </button>
          <p role="status" className="text-late empty:hidden">
            {message}
          </p>
        </form>
      </details>
    </section>
  );
}
