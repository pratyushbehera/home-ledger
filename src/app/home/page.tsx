import { ConfirmDelete } from "../../features/purge/confirm";
import { overview, expense, transition } from "../../features/dashboard/model";
import { Spending, Recent } from "../../features/dashboard/summary";
import { z } from "zod";
import { House } from "../../components/house";
import { formatAmount } from "../../features/service/model";
import { coverage, expiring } from "../../features/warranty/model";
import { QuickActions, Shell } from "../../features/dashboard/actions";
import { ServiceReminders } from "../../features/service/panel";
import { taskFields, taskRow } from "../../features/service/model";
import { Reminders } from "../../features/warranty/coverage";
import { columns } from "../../features/warranty/model";
import { calendarDay } from "../../features/inventory/model";
import { loadRows } from "../../lib/load-rows";
import { roomRow, itemRow } from "../../features/inventory/model";
import { redirect } from "next/navigation";
import { household, clientForRequest } from "../../lib/household";

import { Manager, SettingsPanel } from "./manager";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; deleted?: string; day?: string }>;
}) {
  const { view = "", deleted, day } = await searchParams;
  const date = view === "tasks" ? z.iso.date().safeParse(day).data : undefined;
  const screen = [
    "assets",
    "add",
    "find",
    "tasks",
    "more",
    "documents",
  ].includes(view)
    ? view
    : "today";
  const todayScreen = screen === "today";
  const reminders = todayScreen || screen === "tasks";
  const home = await household();
  if (!home) redirect("/setup");
  const db = await clientForRequest();
  const homeId = home.id;
  if (screen === "more") {
    const [locations, assignments] = await Promise.all([
      loadRows(db, homeId, "rooms", "id,name"),
      loadRows(db, homeId, "assets", "room_id,status"),
    ]);
    const counts = new Map<string, number>();
    for (const { room_id, status } of itemRow
      .pick({ room_id: true, status: true })
      .array()
      .parse(assignments)) {
      if (room_id && status !== "archived")
        counts.set(room_id, (counts.get(room_id) ?? 0) + 1);
    }
    return (
      <Shell view="more">
        <h1>More</h1>
        <p>
          {home.currency} · {home.locale} · {home.timezone}
        </p>
        <SettingsPanel
          home={home}
          rooms={roomRow
            .array()
            .parse(locations)
            .map((room) => ({ ...room, count: counts.get(room.id) ?? 0 }))}
        />
        <ConfirmDelete homeId={home.id} />
      </Shell>
    );
  }
  const [tasks, policies, rooms, items, services, changes] = await Promise.all([
    reminders ? loadRows(db, homeId, "tasks", taskFields) : [],
    reminders ? loadRows(db, homeId, "warranties", columns) : [],
    loadRows(db, homeId, "rooms", "id,name"),
    loadRows(
      db,
      homeId,
      "assets",
      "id,name,room_id,status,lifecycle_version,created_at,category,brand,model,serial,purchased_on,price_minor,retailer,condition,notes",
    ),
    todayScreen
      ? loadRows(db, homeId, "services", "asset_id,kind,cost_minor,created_at")
      : [],
    todayScreen
      ? loadRows(
          db,
          homeId,
          "lifecycle",
          "asset_id,previous_status,next_status,created_at",
        )
      : [],
  ]);
  const inventory = itemRow.array().parse(items);
  const locations = roomRow.array().parse(rooms);
  const today = calendarDay(home.timezone);
  const data = overview(
    inventory,
    expense.array().parse(services),
    transition.array().parse(changes),
  );
  const active = new Set(
    inventory.filter((i) => i.status !== "archived").map((i) => i.id),
  );
  const open = taskRow
    .array()
    .parse(tasks)
    .filter((t) => active.has(t.asset_id));
  const soon = expiring(coverage.array().parse(policies), today).filter((w) =>
    active.has(w.asset_id),
  );
  const money = new Intl.NumberFormat(home.locale, {
    style: "currency",
    currency: home.currency,
  });
  const agenda = (
    <div className="agenda space-y-4">
      <ServiceReminders
        tasks={date ? open.filter((task) => task.due_on === date) : open}
        items={inventory}
        locale={home.locale}
        today={today}
        all={!todayScreen}
      />
      <Reminders
        items={inventory}
        rooms={locations}
        rows={date ? soon.filter((row) => row.ends_on === date) : policies}
        locale={home.locale}
        today={today}
      />
      <section className="hidden only:block">
        <h2>All clear</h2>
        <p>
          {date
            ? "No maintenance or upcoming warranty expiries on this date."
            : todayScreen
              ? "No overdue work or reminders in the next 30 days."
              : "No open tasks or warranties expiring within 30 days."}
        </p>
      </section>
    </div>
  );
  return (
    <Shell
      view={screen === "find" || screen === "documents" ? "assets" : screen}
    >
      {todayScreen ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Today</p>
              <h1>{home.name}</h1>
            </div>
            <p className="text-muted text-sm">
              {new Intl.DateTimeFormat(home.locale, {
                dateStyle: "full",
                timeZone: home.timezone,
              }).format(new Date())}
            </p>
          </div>
          <div className="overview">
            <div className="balance">
              <House />
              <p>Recorded outlay</p>
              <strong>
                {data.count
                  ? formatAmount(money, data.total)
                  : "Your first item"}
              </strong>
              <p>
                {data.count} current {data.count === 1 ? "item" : "items"} ·{" "}
                {locations.length} {locations.length === 1 ? "room" : "rooms"}
              </p>
            </div>
            <div className="metrics">
              <a href="/home?view=tasks">
                <b className="text-late">
                  {open.filter((t) => t.due_on < today).length}
                </b>
                Overdue
              </a>
              <a href="/home?view=tasks#coverage">
                <b className="text-due">{soon.length}</b>Expiring
              </a>
              <a href="/home?view=assets">
                <b>{data.repairCount}</b>In repair
              </a>
            </div>
          </div>
          <QuickActions search={inventory.length > 0} />
          {!inventory.length && (
            <section>
              <h2>Start with one appliance</h2>
              <p>
                Use Quick add to save a name. You can add a receipt and set your
                next service date later.
              </p>
            </section>
          )}
          <div className="columns-home">
            <div>
              <div className="flex justify-between items-center">
                <h2>Needs attention</h2>
                <a href="/home?view=tasks">All tasks</a>
              </div>
              {agenda}
            </div>
            <div>
              <Spending drillDown data={data} home={home} />
              <Recent data={data} home={home} />
            </div>
          </div>
        </>
      ) : screen === "tasks" ? (
        <>
          <h1>Tasks</h1>
          <p>
            All scheduled maintenance and warranties expiring in the next 30
            days.
          </p>
          <form
            method="get"
            action="/home"
            className="sm:grid-cols-[1fr_auto_auto] items-end"
          >
            <input type="hidden" name="view" value="tasks" />
            <label>
              Filter by date
              <input name="day" type="date" required defaultValue={date} />
            </label>
            <button className="primary">Show date</button>
            <a href="/home?view=tasks">All dates</a>
          </form>
          {agenda}
          <section>
            <h2>Schedule or log service</h2>
            {inventory
              .filter((i) => active.has(i.id))
              .map((i) => (
                <a
                  key={i.id}
                  className="block !text-left"
                  href={"/items/" + i.id + "#schedule"}
                >
                  {i.name} ·{" "}
                  {locations.find((r) => r.id === i.room_id)?.name ??
                    "Unassigned"}
                </a>
              ))}
            {!active.size && <a href="/home?view=add">Add your first item</a>}
          </section>
        </>
      ) : screen === "documents" ? (
        <>
          <h1>Documents</h1>
          <p>Select an asset to upload or review its private files.</p>
          <section>
            <h2>Asset vaults</h2>
            {inventory.map((i) => (
              <a
                key={i.id}
                className="block !text-left"
                href={"/items/" + i.id + "#vault"}
              >
                {i.name} ·{" "}
                {i.serial ??
                  locations.find((r) => r.id === i.room_id)?.name ??
                  "Unassigned"}{" "}
                {i.status === "archived" ? "(Archived)" : ""}
              </a>
            ))}
          </section>
        </>
      ) : (
        <>
          <h1>Assets</h1>
          {deleted === "item" && <p role="status">Item permanently deleted.</p>}
          <Manager home={home} rooms={locations} items={inventory} />
        </>
      )}
    </Shell>
  );
}
