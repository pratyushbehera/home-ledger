"use client";
import { useRef, useState, useTransition } from "react";
import { saveService } from "./actions";
import type { Task, Visit } from "./model";

export type Options = {
  asset: string;
  today: string;
  currency: string;
  receipts: { id: string; kind: string }[];
};

export function ServiceForm({
  options,
  action,
  task,
  visit,
}: {
  options: Options;
  action: "add" | "reschedule" | "cancel" | "record";
  task?: Task;
  visit?: Visit;
}) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState("");
  const request = useRef("");
  const container = useRef<HTMLDetailsElement>(null);
  const { asset, today, currency, receipts } = options;
  const record = action === "record";
  const title = record
    ? visit
      ? "Edit visit"
      : task
        ? "Complete task"
        : "Log service or repair"
    : action === "add"
      ? "Schedule maintenance"
      : action === "cancel"
        ? "Cancel task"
        : "Reschedule";
  return (
    <div>
      <details ref={container}>
        <summary>{title}</summary>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            data.set("action", action);
            data.set("target", asset);
            if (task) data.set("task", task.id);
            if (visit) data.set("edit_id", visit.id);
            if (record) {
              request.current ||= crypto.randomUUID();
              data.set("request_key", request.current);
              data.set("currency_code", currency);
            }
            setMessage("");
            start(async () => {
              try {
                const issue = await saveService(data);
                if (issue) {
                  setMessage(issue);
                  return;
                }
                request.current = "";
                if (!visit) form.reset();
                if (container.current) container.current.open = false;
                setMessage("Saved.");
              } catch {
                setMessage(
                  "Connection lost. Retry the same submission or check history before making changes.",
                );
              }
            });
          }}
        >
          <fieldset className="grid gap-4 min-w-0" disabled={pending}>
            {(action === "add" || record) && (
              <label>
                {record ? "Work performed" : "Task name"}
                <input
                  name="label"
                  defaultValue={visit?.title ?? task?.title}
                  required
                  maxLength={100}
                />
              </label>
            )}
            {!record && action !== "cancel" && (
              <label>
                Due date
                <input
                  type="date"
                  name="due"
                  defaultValue={task?.due_on}
                  required
                />
              </label>
            )}
            {record && (
              <>
                <label>
                  Visit type
                  <select
                    name="work_kind"
                    defaultValue={
                      visit?.kind ?? (task ? "maintenance" : "repair")
                    }
                  >
                    <option value="maintenance">Maintenance</option>
                    <option value="repair">Repair</option>
                  </select>
                </label>
                <label>
                  Service date
                  <input
                    type="date"
                    name="performed"
                    required
                    max={today}
                    defaultValue={visit?.performed_on ?? today}
                  />
                </label>
                <label>
                  Cost ({currency})
                  <input
                    name="amount"
                    inputMode="decimal"
                    placeholder="Unknown"
                    defaultValue={
                      visit?.cost_minor == null
                        ? ""
                        : (visit.cost_minor / 100).toFixed(2)
                    }
                  />
                </label>
                <label>
                  Service provider
                  <input
                    name="vendor"
                    maxLength={120}
                    defaultValue={visit?.provider ?? ""}
                  />
                </label>
                <label>
                  Visit notes
                  <textarea
                    className="block w-full border border-muted p-3 rounded-xl mt-2"
                    name="memo"
                    maxLength={2000}
                    defaultValue={visit?.notes ?? ""}
                  />
                </label>
                <label>
                  Receipt
                  <select name="receipt" defaultValue={visit?.receipt_id ?? ""}>
                    <option value="">No receipt</option>
                    {receipts.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.kind} · {r.id.slice(0, 8)}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="text-sm text-muted">
                  Upload receipts in the document vault. You can link one later
                  by editing this visit.
                </p>
                {!visit && (
                  <label>
                    Next service date (optional)
                    <input type="date" name="next_due" />
                  </label>
                )}
              </>
            )}
            {action === "cancel" && <p>Remove this task from reminders?</p>}
            <button className="primary">
              {record
                ? visit
                  ? "Save changes"
                  : "Save visit"
                : action === "add"
                  ? "Add task"
                  : action === "cancel"
                    ? "Confirm cancellation"
                    : "Save date"}
            </button>
          </fieldset>
        </form>
      </details>
      <p role="status">{pending ? "Saving…" : message}</p>
    </div>
  );
}
