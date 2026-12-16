import { overview, expense, transition } from "../../features/dashboard/model";
import { Spending, Recent } from "../../features/dashboard/summary";
import { QuickActions } from "../../features/dashboard/actions";
import { ServiceReminders } from "../../features/service/panel";
import { taskFields, taskRow } from "../../features/service/model";
import { Reminders } from "../../features/warranty/coverage";
import { columns } from "../../features/warranty/model";
import { calendarDay } from "../../features/inventory/model";
import { loadRows } from "../../lib/load-rows";
import { roomRow, itemRow } from "../../features/inventory/model";
import { redirect } from "next/navigation";
import { household, clientForRequest } from "../../lib/household";
import { signOut } from "../actions";
import { Manager } from "./manager";

export default async function Home() {
  const home = await household();
  if (!home) redirect("/setup");
  const db = await clientForRequest();
  const homeId = home.id;
  const [tasks, policies, rooms, items, services, changes] = await Promise.all([
    loadRows(db, homeId, "tasks", taskFields),
    loadRows(db, homeId, "warranties", columns),
    loadRows(db, homeId, "rooms", "id,name"),
    loadRows(
      db,
      homeId,
      "assets",
      "id,name,room_id,status,lifecycle_version,created_at,category,brand,model,serial,purchased_on,price_minor,retailer,condition,notes",
    ),
    loadRows(db, homeId, "services", "asset_id,kind,cost_minor,created_at"),
    loadRows(
      db,
      homeId,
      "lifecycle",
      "asset_id,previous_status,next_status,created_at",
    ),
  ]);
  const inventory = itemRow.array().parse(items);
  const locations = roomRow.array().parse(rooms);
  const today = calendarDay(home.timezone);
  const data = overview(
    inventory,
    expense.array().parse(services),
    transition.array().parse(changes),
  );
  return (
    <main className="account dashboard">
      <p>HomeLedger · Today</p>
      <div className="rounded-3xl bg-brand text-white p-6">
        <p>
          {new Intl.DateTimeFormat(home.locale, {
            dateStyle: "medium",
            timeZone: home.timezone,
          }).format(new Date())}
        </p>
        <h1 className="my-2">{home.name}</h1>
        <p>
          {home.currency} · {home.locale} · {home.timezone}
        </p>
        <div className="mt-5">
          <QuickActions search={inventory.length > 0} />
        </div>
      </div>
      <div className="space-y-4">
        <ServiceReminders
          tasks={taskRow.array().parse(tasks)}
          items={inventory}
          locale={home.locale}
          today={today}
        />
        <Reminders
          items={inventory}
          rooms={locations}
          rows={policies}
          locale={home.locale}
          today={today}
        />
        {data.count > 0 && (
          <p className="hidden only:block text-muted">
            No overdue tasks, service dates or warranty expiries in the next 30
            days.
          </p>
        )}
      </div>
      <Spending data={data} home={home} />
      <Recent data={data} home={home} />
      <Manager home={home} rooms={locations} items={inventory} />
      <form action={signOut}>
        <button className="primary">Sign out</button>
      </form>
    </main>
  );
}
