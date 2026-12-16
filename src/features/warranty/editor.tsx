"use client";
import { useRef, useState, useTransition } from "react";
import { changeWarranty } from "./actions";
import { type Warranty, titles } from "./model";

export function Editor({
  record,
  kind,
  asset,
}: {
  record?: Warranty;
  kind: Warranty["kind"];
  asset: string;
}) {
  const [busy, start] = useTransition();
  const [message, set] = useState("");
  const ref = useRef<HTMLDetailsElement>(null);
  const label = titles[kind].toLowerCase() + " warranty";
  return (
    <>
      <details ref={ref}>
        <summary>
          {record ? "Edit" : "Add"} {label}
        </summary>
        <form
          key={record?.id ?? "new"}
          onSubmit={(e) => {
            e.preventDefault();
            const intent =
              (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ??
              "save";
            if (
              intent === "remove" &&
              !window.confirm(
                "Remove this " +
                  label +
                  "? Attached files will stay in your vault.",
              )
            )
              return;
            const data = new FormData(e.currentTarget);
            data.set("intent", intent);
            set("");
            start(async () => {
              try {
                const issue = await changeWarranty(data);
                if (issue) {
                  set(issue);
                  return;
                }
                if (ref.current) ref.current.open = false;
                set(
                  intent === "remove" ? "Warranty removed." : "Warranty saved.",
                );
              } catch {
                set("Connection lost. Check the saved dates before retrying.");
              }
            });
          }}
        >
          <input type="hidden" name="asset_id" value={asset} />
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="id" value={record?.id ?? ""} />
          <label>
            Provider
            <input
              name="provider"
              maxLength={120}
              defaultValue={record?.provider ?? ""}
            />
          </label>
          <label>
            Support phone or email
            <input
              name="contact"
              maxLength={160}
              defaultValue={record?.contact ?? ""}
            />
          </label>
          <label>
            Policy number
            <input
              name="reference"
              maxLength={100}
              defaultValue={record?.reference ?? ""}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              Start date (optional)
              <input
                name="starts_on"
                type="date"
                defaultValue={record?.starts_on ?? ""}
              />
            </label>
            <label>
              End date
              <input
                name="ends_on"
                type="date"
                required
                defaultValue={record?.ends_on ?? ""}
              />
            </label>
          </div>
          <button className="primary" value="save" disabled={busy}>
            Save {label}
          </button>
          {record && (
            <button
              value="remove"
              formNoValidate
              className="text-late"
              disabled={busy}
            >
              Remove {label}
            </button>
          )}
        </form>
      </details>
      <p role="status">{busy ? "Saving…" : message}</p>
    </>
  );
}
