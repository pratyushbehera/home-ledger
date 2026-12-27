import { uploadMiB } from "../../../features/vault/limits";
import { ConfirmDelete } from "../../../features/purge/confirm";
import { Shell } from "../../../features/dashboard/actions";
import { ServicePanel } from "../../../features/service/panel";
import {
  taskFields,
  taskRow,
  visitFields,
  visitRow,
} from "../../../features/service/model";
import { Warranties } from "../../../features/warranty/coverage";
import { details } from "../../../features/warranty/model";
import { Vault } from "../../../features/vault/vault";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { BookOpen, History } from "lucide-react";
import { household, clientForRequest } from "../../../lib/household";
import { loadRows } from "../../../lib/load-rows";
import {
  itemRow,
  roomRow,
  calendarDay,
} from "../../../features/inventory/model";
import { eventRow, labels, timeline } from "../../../features/passport/history";
import { Controls, Edit, Serial } from "../../../features/passport/controls";

export default async function Passport({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const home = await household();
  if (!home) redirect("/setup");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const db = await clientForRequest();
  const { data, error } = await db
    .from("assets")
    .select("*")
    .eq("home_id", home.id)
    .eq("id", id)
    .maybeSingle();
  if (error) throw Error("Unable to load passport");
  if (!data) notFound();
  const item = itemRow.parse(data);
  const [tasks, visits, policies, locations, history, documents] =
    await Promise.all([
      loadRows(db, home.id, "tasks", taskFields, id),
      loadRows(db, home.id, "services", visitFields, id),
      loadRows(db, home.id, "warranties", details, id),
      loadRows(db, home.id, "rooms", "id,name"),
      loadRows(
        db,
        home.id,
        "lifecycle",
        "previous_status,next_status,reason,effective_on,version",
        id,
      ),
      db
        .from("documents")
        .select("id,kind,mime,bytes,created_at")
        .eq("home_id", home.id)
        .eq("asset_id", id)
        .order("created_at", { ascending: false }),
    ]);
  if (documents.error) throw Error("Could not load documents");
  const openTasks = taskRow.array().parse(tasks);
  const today = calendarDay(home.timezone);
  const rooms = roomRow.array().parse(locations);
  const events = eventRow.array().parse(history);
  const date = new Intl.DateTimeFormat(home.locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const money = new Intl.NumberFormat(home.locale, {
    style: "currency",
    currency: home.currency,
  });
  const facts = [
    ["Category", item.category],
    ["Brand", item.brand],
    ["Model", item.model],
    ["Condition", item.condition],
    [
      "Purchased",
      item.purchased_on && date.format(new Date(item.purchased_on)),
    ],
    [
      "Purchase price",
      item.price_minor === null
        ? "Unknown"
        : money.format(item.price_minor / 100),
    ],
    ["Retailer", item.retailer],
    ["Notes", item.notes],
  ];
  return (
    <Shell view="assets">
      <a className="inline-block" href="/home?view=assets">
        ← Back to inventory
      </a>
      <div className="rounded-3xl bg-brand p-5 text-white space-y-4">
        <p className="flex gap-2 items-center">
          <BookOpen aria-hidden /> Digital asset passport
        </p>
        <h1>{item.name}</h1>
        <p>
          {rooms.find((r) => r.id === item.room_id)?.name ?? "Unassigned"} ·{" "}
          <strong>{labels[item.status]}</strong>
        </p>
        <div className="border-t border-white/40 pt-3">
          Serial number
          {item.serial ? (
            <Serial serial={item.serial} />
          ) : (
            <p>Add a serial number in Edit item details.</p>
          )}
        </div>
      </div>
      <div className="jump">
        <a href="#vault">Documents</a>
        <a href="#standard">Warranty</a>
        <a href="#schedule">Maintenance</a>
        <a href="#history">History</a>
      </div>
      <ServicePanel
        tasks={openTasks}
        visits={visitRow.array().parse(visits)}
        locale={home.locale}
        item={item}
        options={{
          asset: id,
          today,
          currency: home.currency,
          receipts: documents.data.map(({ id, kind }) => ({ id, kind })),
        }}
      />
      <Warranties
        asset={id}
        rows={policies}
        today={today}
        locale={home.locale}
      />
      <Vault
        maxMiB={uploadMiB()}
        asset={id}
        files={documents.data}
        locale={home.locale}
        zone={home.timezone}
      />
      <section>
        <h2>Product and purchase</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {facts.map(([key, value]) => (
            <div key={key}>
              <dt className="text-sm text-muted">{key}</dt>
              <dd className="whitespace-pre-wrap">{value || "Not recorded"}</dd>
            </div>
          ))}
        </dl>
        <Edit item={item} home={home} rooms={rooms} />
      </section>
      <section>
        <h2>Update status</h2>
        {item.status === "archived" &&
          openTasks.some((t) => t.due_on < today) && (
            <p className="text-late">
              Restoring this item will bring overdue tasks back to your
              reminders.
            </p>
          )}
        <Controls item={item} today={today} />
      </section>
      <section id="history">
        <h2>
          <History aria-hidden />
          Lifecycle history
        </h2>
        <ol className="border-l border-line pl-5 space-y-4">
          {timeline(item, events, home.timezone).map((e) => (
            <li key={e.order}>
              <strong>{e.title}</strong>
              <br />
              <time className="text-sm text-muted" dateTime={e.date}>
                {date.format(new Date(e.date))}
              </time>
            </li>
          ))}
        </ol>
      </section>
      {item.status === "archived" && (
        <ConfirmDelete
          homeId={home.id}
          item={{ id: item.id, version: item.lifecycle_version }}
        />
      )}
    </Shell>
  );
}
