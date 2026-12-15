"use client";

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
    name: "Air conditioner",
    room: "Bedroom",
    icon: AirVent,
    task: "Clean air filter",
    due: "12 Dec",
    late: true,
  },
  {
    name: "Washing machine",
    room: "Utility",
    icon: WashingMachine,
    task: "Drum cleaning",
    due: "18 Dec",
    late: false,
  },
  { name: "Refrigerator", room: "Kitchen", icon: Refrigerator },
];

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
              <h2>My home</h2>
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
        <p className="text-sm text-muted mt-6">
          Read-only preview · Sample data for 15 Dec 2026
        </p>
      </main>
    </>
  );
}
