"use client";
import { useActionState, useState, useRef } from "react";
import { ItemForm } from "../inventory/inventory";
import type { Item, Home, Room } from "../inventory/model";
import { reasons } from "./history";
import { transition } from "./change";

export function Serial({ serial }: { serial: string }) {
  const [message, set] = useState("");
  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <code className="select-all">{serial}</code>
        <button
          type="button"
          className="rounded-xl px-4 bg-white text-brand"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(serial);
              set("Copied.");
            } catch {
              set("Select the serial number to copy it manually.");
            }
          }}
        >
          Copy serial
        </button>
      </div>
      <span role="status">{message}</span>
    </div>
  );
}

export function Edit({
  item,
  home,
  rooms,
}: {
  item: Item;
  home: Home;
  rooms: Room[];
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [message, set] = useState("");
  return (
    <>
      <details ref={ref}>
        <summary>Edit item details</summary>
        <ItemForm
          item={item}
          home={home}
          rooms={rooms}
          onSaved={() => {
            if (ref.current) ref.current.open = false;
            set("Details saved.");
          }}
        />
      </details>
      <span role="status">{message}</span>
    </>
  );
}

export function Controls({ item, today }: { item: Item; today: string }) {
  const [message, action, pending] = useActionState(transition, "");
  const archived = item.status === "archived";
  const hidden = (
    <>
      <input type="hidden" name="target" value={item.id} />
      <input
        type="hidden"
        name="expected_version"
        value={item.lifecycle_version}
      />
    </>
  );
  return (
    <>
      <form action={action}>
        {hidden}
        <button
          className="primary"
          name="destination"
          disabled={pending}
          value={item.status === "active" ? "repair" : "active"}
        >
          {archived
            ? "Restore item"
            : item.status === "active"
              ? "Mark under repair"
              : "Return to active"}
        </button>
      </form>
      {!archived && (
        <details>
          <summary>Archive item</summary>
          <form action={action}>
            {hidden}
            <input type="hidden" name="destination" value="archived" />
            <label>
              Archive reason
              <select name="archive_reason" required defaultValue="">
                <option value="" disabled>
                  Choose a reason
                </option>
                {reasons.map((r) => (
                  <option key={r} value={r}>
                    {r[0].toUpperCase() + r.slice(1)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Archive date
              <input
                type="date"
                name="archive_date"
                defaultValue={today}
                max={today}
                required
              />
            </label>
            <p>
              This moves the item out of current inventory. You can restore it
              with its history.
            </p>
            <button className="primary" disabled={pending}>
              Confirm archive
            </button>
          </form>
        </details>
      )}
      <p role="status">{pending ? "Saving…" : message}</p>
    </>
  );
}
