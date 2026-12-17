import { ShieldCheck, CalendarClock } from "lucide-react";
import { Status } from "../../components/ui";
import { Editor } from "./editor";
import {
  type Warranty,
  coverage,
  warranty,
  kinds,
  titles,
  expiring,
  status,
  daysLeft,
} from "./model";
import type { Item, Room } from "../inventory/model";

function dateLabel(locale: string) {
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  return (day: string) => date.format(new Date(day));
}

export function Warranties({
  rows,
  today,
  locale,
  asset,
}: {
  rows: unknown[];
  today: string;
  locale: string;
  asset: string;
}) {
  const records = warranty.array().parse(rows);
  const format = dateLabel(locale);
  return (
    <section id="warranties" aria-label="Warranties">
      <h2>
        <ShieldCheck aria-hidden />
        Warranties
      </h2>
      {kinds.map((kind) => {
        const record: Warranty | undefined = records.find(
          (r) => r.kind === kind,
        );
        const label = status(record, today);
        return (
          <article
            id={kind}
            key={kind}
            aria-label={titles[kind] + " warranty"}
            className="space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold">{titles[kind]}</h3>
              {record ? (
                <Status
                  tone={
                    label === "Expired"
                      ? "late"
                      : label === "Active"
                        ? "ok"
                        : "due"
                  }
                >
                  {label}
                </Status>
              ) : (
                <span className="text-muted">{label}</span>
              )}
            </div>
            {record && (
              <>
                <p>
                  {record.starts_on
                    ? "Starts " + format(record.starts_on) + " · "
                    : ""}
                  Ends {format(record.ends_on)}
                </p>
                {record.provider && <p>Provider · {record.provider}</p>}
                {record.contact && <p>Support · {record.contact}</p>}
                {record.reference && <p>Policy · {record.reference}</p>}
              </>
            )}
            <Editor asset={asset} kind={kind} record={record} />
          </article>
        );
      })}
      <p className="text-sm text-muted">
        Based on your recorded dates. Check the provider’s terms before making a
        claim.
      </p>
    </section>
  );
}

export function Reminders({
  rows,
  items,
  rooms,
  today,
  locale,
}: {
  rows: unknown[];
  items: Item[];
  rooms: Room[];
  today: string;
  locale: string;
}) {
  const current = new Map(
    items.filter((i) => i.status !== "archived").map((i) => [i.id, i]),
  );
  const locations = new Map(rooms.map((r) => [r.id, r.name]));
  const soon = expiring(coverage.array().parse(rows), today);
  const format = dateLabel(locale);
  const links = soon.flatMap((record) => {
    const item = current.get(record.asset_id);
    if (!item) return [];
    const left = daysLeft(record.ends_on, today);
    return [
      <a
        className="block !text-left"
        key={item.id + record.kind}
        href={"/items/" + item.id + "#" + record.kind}
      >
        <strong>
          {item.name} · {locations.get(item.room_id ?? "") ?? "Unassigned"}
        </strong>
        <span className="block text-sm">
          {titles[record.kind]} warranty ·{" "}
          {left === 0
            ? "Ends today"
            : left === 1
              ? "Ends tomorrow"
              : "Ends in " + left + " days"}{" "}
          · {format(record.ends_on)}
        </span>
      </a>,
    ];
  });
  if (!links.length) return null;
  return (
    <section id="coverage" aria-label="Warranty reminders">
      <h2>
        <CalendarClock aria-hidden />
        Expiring warranties
      </h2>
      <div className="divide-y divide-line">{links}</div>
    </section>
  );
}
