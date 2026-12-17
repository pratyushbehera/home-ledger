import { CalendarClock, Wrench, Wallet } from "lucide-react";
import {
  dueLabel,
  formatAmount,
  ownership,
  type Task,
  type Visit,
} from "./model";
import { ServiceForm, type Options } from "./forms";
import { daysLeft } from "../warranty/model";
import type { Item } from "../inventory/model";

function dates(locale: string) {
  const fmt = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  return (day: string) => fmt.format(new Date(day));
}

export function ServiceReminders({
  all = false,
  tasks,
  items,
  locale,
  today,
}: {
  all?: boolean;
  tasks: Task[];
  items: Item[];
  locale: string;
  today: string;
}) {
  const current = new Map(
    items.filter((i) => i.status !== "archived").map((i) => [i.id, i]),
  );
  const display = dates(locale);
  const upcoming = tasks.filter(
    (t) => current.has(t.asset_id) && (all || daysLeft(t.due_on, today) <= 30),
  );
  if (!upcoming.length) return null;
  return (
    <section aria-label="Maintenance reminders">
      <h2>
        <CalendarClock aria-hidden />
        Maintenance due
      </h2>
      <div className="divide-y divide-line">
        {upcoming.map((t) => (
          <a
            key={t.id}
            href={"/items/" + t.asset_id + "#task-" + t.id}
            className="block !text-left"
          >
            <strong>
              {t.title} · {current.get(t.asset_id)?.name}
            </strong>
            <span
              className={
                "block text-sm " + (t.due_on < today ? "text-late" : "")
              }
            >
              {dueLabel(t.due_on, today)} · {display(t.due_on)}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function ServicePanel({
  tasks,
  visits,
  item,
  options,
  locale,
}: {
  tasks: Task[];
  visits: Visit[];
  item: Item;
  options: Options;
  locale: string;
}) {
  const display = dates(locale);
  const archived = item.status === "archived";
  const cost = ownership(item.price_minor, visits);
  const fmt = new Intl.NumberFormat(locale, {
    currency: options.currency,
    style: "currency",
  });
  const money = (n: bigint | null) => formatAmount(fmt, n);
  return (
    <>
      <section id="schedule" aria-label="Maintenance schedule">
        <h2>
          <CalendarClock aria-hidden />
          Maintenance schedule
        </h2>
        {archived ? (
          <p>
            Reminders paused while archived. Restoring brings back open tasks
            with their original dates.
          </p>
        ) : (
          <ServiceForm options={options} action="add" />
        )}
        {!tasks.length && <p>No open tasks.</p>}
        {tasks.map((t) => (
          <article
            key={t.id}
            className="border-t border-line pt-4"
            id={"task-" + t.id}
          >
            <h3 className="font-semibold">{t.title}</h3>
            <p className={t.due_on < options.today ? "text-late" : ""}>
              {dueLabel(t.due_on, options.today)} · {display(t.due_on)}
            </p>
            {!archived && (
              <>
                <ServiceForm options={options} action="record" task={t} />
                <ServiceForm options={options} action="reschedule" task={t} />
                <ServiceForm options={options} action="cancel" task={t} />
              </>
            )}
          </article>
        ))}
      </section>
      <section aria-label="Service history">
        <h2>
          <Wrench aria-hidden />
          Service history
        </h2>
        {!archived && <ServiceForm options={options} action="record" />}
        {!visits.length && <p>No visits recorded.</p>}
        {visits.map((v) => (
          <article key={v.id} className="border-t border-line pt-4">
            <h3 className="font-semibold">{v.title}</h3>
            <p>
              {display(v.performed_on)} ·{" "}
              {v.kind === "repair" ? "Repair" : "Maintenance"} ·{" "}
              {v.cost_minor === null
                ? "Cost unknown"
                : money(BigInt(v.cost_minor))}
            </p>
            {v.provider && <p>{v.provider}</p>}
            {v.notes && <p className="whitespace-pre-wrap">{v.notes}</p>}
            {v.receipt_id &&
              options.receipts.some((r) => r.id === v.receipt_id) && (
                <a
                  className="inline-block"
                  href={
                    "/items/" +
                    item.id +
                    "/documents?file=" +
                    v.receipt_id +
                    "&download=1"
                  }
                  download
                >
                  Download receipt
                </a>
              )}
            {!archived && (
              <ServiceForm
                key={JSON.stringify(v)}
                action="record"
                options={options}
                visit={v}
              />
            )}
          </article>
        ))}
      </section>
      <section aria-label="Total cost of ownership">
        <h2>
          <Wallet aria-hidden />
          Total cost of ownership
        </h2>
        <p className="text-2xl font-semibold">{money(cost.total)}</p>
        <p>
          Purchase ·{" "}
          {item.price_minor === null
            ? "Unknown"
            : money(BigInt(item.price_minor))}
        </p>
        <p>Recorded maintenance · {money(cost.maintenance)}</p>
        <p>Recorded repairs · {money(cost.repairs)}</p>
        {(cost.missing > 0 || item.price_minor === null) && (
          <p className="text-muted">
            Known amounts only.{" "}
            {item.price_minor === null ? "Purchase price missing. " : ""}
            {cost.missing > 0 && "Visits without a cost: " + cost.missing}
          </p>
        )}
      </section>
    </>
  );
}
