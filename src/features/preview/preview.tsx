"use client";

import { overview } from "../dashboard/model";
import { Spending, Recent } from "../dashboard/summary";
import { useState } from "react";
import {
  House as Home,
  Boxes,
  Wrench,
  AirVent,
  Refrigerator,
  WashingMachine,
  Search,
  BookOpen,
} from "lucide-react";
import { Row, Status } from "../../components/ui";
import { House } from "../../components/house";

const tabs = [
  { name: "Today", icon: Home },
  { name: "Items", icon: Boxes },
  { name: "Service", icon: Wrench },
] as const;
const items = [
  {
    id: "cooling",
    price_minor: 4299000,
    name: "Air conditioner",
    room: "Bedroom",
    icon: AirVent,
    task: "Clean air filter",
    due: "12 Dec",
    late: true,
  },
  {
    id: "washer",
    price_minor: null,
    name: "Washing machine",
    room: "Utility",
    icon: WashingMachine,
    task: "Drum cleaning",
    due: "18 Dec",
    late: false,
  },
  {
    id: "fridge",
    price_minor: 3200000,
    name: "Refrigerator",
    room: "Kitchen",
    icon: Refrigerator,
  },
];

const home = { locale: "en-IN", currency: "INR", timezone: "Asia/Kolkata" };
const sample = overview(
  items.map((item, index) => ({
    ...item,
    status: "active" as const,
    created_at: "2026-11-0" + (index + 1) + "T06:00:00Z",
  })),
  [
    {
      asset_id: "cooling",
      kind: "repair",
      cost_minor: 120000,
      created_at: "2026-12-10T06:00:00Z",
    },
    {
      asset_id: "washer",
      kind: "maintenance",
      cost_minor: 85000,
      created_at: "2026-12-09T06:00:00Z",
    },
  ],
  [],
);
export default function Preview() {
  const [tab, setTab] = useState<(typeof tabs)[number]["name"]>("Today");
  const [query, setQuery] = useState("");
  const inventory = tab === "Items";
  const visible = items.filter((item) =>
    inventory
      ? (item.name + " " + item.room)
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      : item.task,
  );
  return (
    <>
      <header>
        <div className="brand">
          <BookOpen aria-hidden />
          HomeLedger
        </div>
        <a className="text-brand underline py-3" href="/login">
          Sign in
        </a>
      </header>
      <nav aria-label="Main">
        {tabs.map(({ name, icon: Icon }) => (
          <button
            key={name}
            aria-current={tab === name ? "page" : undefined}
            onClick={() => setTab(name)}
          >
            <Icon size={21} aria-hidden />
            {name}
          </button>
        ))}
      </nav>
      <main>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <h1>{tab}</h1>
          <span className="text-sm text-muted">Tuesday, 15 Dec 2026</span>
        </div>
        {tab === "Today" && (
          <section className="hero">
            <House />
            <div className="relative">
              <h2>Sample home</h2>
              <p className="mt-1 mb-6">3 items across 3 rooms</p>
              <button className="action" onClick={() => setTab("Items")}>
                View items <Boxes size={18} aria-hidden />
              </button>
            </div>
          </section>
        )}
        <section>
          <h2>
            {inventory
              ? "Household inventory"
              : tab === "Today"
                ? "Needs attention"
                : "Service schedule"}
          </h2>
          {inventory && (
            <label className="search">
              <Search size={20} aria-hidden />
              <input
                type="search"
                aria-label="Search items"
                placeholder="Search by item or room"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          )}
          <ul className="divide-y divide-line">
            {visible.map((item) => (
              <Row
                key={item.name}
                icon={item.icon}
                title={inventory ? item.name : item.task!}
                detail={inventory ? item.room : item.name + " · " + item.room}
              >
                <a className="underline text-brand py-3" href={"#" + item.id}>
                  Passport<span className="sr-only"> for {item.name}</span>
                </a>
                {!inventory && (
                  <Status tone={item.late ? "late" : "due"}>
                    {item.late ? "Overdue" : "Due"} · {item.due}
                  </Status>
                )}
              </Row>
            ))}
          </ul>
          {!visible.length && (
            <p role="status" className="py-5">
              No matching items.{" "}
              <button className="underline" onClick={() => setQuery("")}>
                Clear search
              </button>
            </p>
          )}
        </section>
        {tab === "Today" && (
          <>
            <a className="block py-3 underline text-brand" href="#fridge">
              Refrigerator · Standard warranty ends 28 Dec
            </a>
            <Spending data={sample} home={home} />
            <Recent data={sample} home={home} preview />
          </>
        )}
        {items.map((item) => (
          <section
            key={item.id}
            id={item.id}
            tabIndex={-1}
            className="hidden target:block scroll-mt-4 rounded-2xl p-5 bg-white space-y-3"
          >
            <h2>{item.name} passport</h2>
            <p>
              {item.room} · Serial DEMO-{item.id.toUpperCase()}
            </p>
            <p>
              {item.id === "cooling"
                ? "10 Dec · Fan repair · ₹1,200.00"
                : item.id === "washer"
                  ? "9 Dec · Drum service · ₹850.00"
                  : "Standard warranty · Covered through 28 Dec 2026"}
            </p>
            {item.task && (
              <p>
                {item.task} · {item.due}
              </p>
            )}
            <details>
              <summary className="cursor-pointer py-3">
                View sample purchase record
              </summary>
              <p>
                {item.price_minor === null
                  ? "Purchase price unknown"
                  : new Intl.NumberFormat(home.locale, {
                      style: "currency",
                      currency: home.currency,
                    }).format(item.price_minor / 100)}
              </p>
            </details>
            <a href="#" className="block py-3 underline text-brand">
              Back to top
            </a>
          </section>
        ))}
        <p className="text-sm text-muted mt-6">
          Read-only preview · Sample data for 15 Dec 2026
        </p>
      </main>
    </>
  );
}
