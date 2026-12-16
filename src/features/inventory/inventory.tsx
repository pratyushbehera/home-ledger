"use client";
import { useState, useTransition, useRef } from "react";
import { Boxes, ChevronDown } from "lucide-react";
import { type Room, type Home, type Item, selectItems } from "./model";
import { saveItem } from "./save";

const attributes = [
  ["category", "Category", 80],
  ["brand", "Brand", 80],
  ["model", "Model", 120],
  ["serial", "Serial number", 120],
  ["retailer", "Retailer", 120],
  ["condition", "Condition", 40],
] as const;

export function ItemForm({
  item,
  home,
  rooms,
  onSaved,
}: {
  item?: Item;
  home: Home;
  rooms: Room[];
  onSaved: () => void;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <form
      className="inventory-form"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        setError("");
        start(async () => {
          try {
            const message = await saveItem(data);
            if (message) {
              setError(message);
              return;
            }
            if (!item) form.reset();
            onSaved();
          } catch {
            setError(
              "Connection lost. Refresh to check whether your item was saved.",
            );
          }
        });
      }}
    >
      <input type="hidden" name="id" value={item?.id ?? ""} />
      <input type="hidden" name="price_currency" value={home.currency} />
      <label>
        Item name
        <input name="name" maxLength={80} required defaultValue={item?.name} />
      </label>
      <label>
        Room
        <select name="room_id" defaultValue={item?.room_id ?? ""}>
          <option value="">Unassigned</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <details open={!!item}>
        <summary>Product and purchase details</summary>
        <div className="grid gap-4 py-4 sm:grid-cols-2">
          {attributes.map(([field, label, max]) => (
            <label key={field}>
              {label}
              <input
                name={field}
                maxLength={max}
                defaultValue={item?.[field] ?? ""}
              />
            </label>
          ))}
          <label>
            Purchase date
            <input
              type="date"
              name="purchased_on"
              defaultValue={item?.purchased_on ?? ""}
            />
          </label>
          <label>
            Purchase price ({home.currency})
            <input
              inputMode="decimal"
              name="price_minor"
              placeholder="Unknown"
              defaultValue={
                item?.price_minor == null
                  ? ""
                  : (item.price_minor / 100).toFixed(2)
              }
            />
          </label>
          <label className="sm:col-span-2">
            Notes
            <textarea
              rows={3}
              name="notes"
              maxLength={2000}
              defaultValue={item?.notes ?? ""}
            />
          </label>
        </div>
      </details>
      {error && (
        <p role="alert" className="text-late">
          {error}
        </p>
      )}
      <button disabled={pending} className="primary">
        {pending ? "Saving…" : item ? "Save changes" : "Save item"}
      </button>
    </form>
  );
}

const initial = { query: "", room: "", category: "", order: "newest" };
export function Inventory({
  home,
  items,
  rooms,
  children,
}: {
  home: Home;
  items: Item[];
  rooms: Room[];
  children: (item: Item) => React.ReactNode;
}) {
  const [filters, set] = useState(initial);
  const [notice, announce] = useState("");
  const [limit, show] = useState(20);
  const add = useRef<HTMLDetailsElement>(null);
  const byId = new Map(rooms.map((room) => [room.id, room.name]));
  const categories = [
    ...new Set(items.flatMap((i) => (i.category ? [i.category] : []))),
  ].sort();
  const [archived, setArchived] = useState(false);
  const current = items.filter((i) => i.status !== "archived");
  const visible = selectItems(
    archived ? items.filter((i) => i.status === "archived") : current,
    byId,
    filters,
    home.locale,
  );
  const money = new Intl.NumberFormat(home.locale, {
    style: "currency",
    currency: home.currency,
  });
  const date = new Intl.DateTimeFormat(home.locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  function update(next: Partial<typeof initial>) {
    set({ ...filters, ...next });
    show(20);
    announce("");
  }
  return (
    <section aria-label="Inventory">
      <h2>
        <Boxes aria-hidden />
        Items · {items.length}
      </h2>
      <div className="flex flex-wrap gap-2">
        {["Current", "Archived"].map((label, index) => (
          <button
            key={label}
            className="rounded-xl px-4 aria-pressed:bg-brand aria-pressed:text-white"
            aria-pressed={archived === Boolean(index)}
            onClick={() => {
              setArchived(Boolean(index));
              update(initial);
            }}
          >
            {label} ({index ? items.length - current.length : current.length})
          </button>
        ))}
      </div>
      <details ref={add} id="new-item">
        <summary className="rounded-xl bg-brand px-4 text-white">
          Add an item
        </summary>
        <ItemForm
          home={home}
          rooms={rooms}
          onSaved={() => {
            update(initial);
            setArchived(false);
            announce("Item added.");
            if (add.current) add.current.open = false;
          }}
        />
      </details>
      <p role="status" className="empty:hidden text-brand">
        {notice}
      </p>
      {!items.length ? (
        <p>No items yet.</p>
      ) : (
        <>
          <label>
            Search items or rooms
            <input
              type="search"
              id="find-item"
              placeholder="Name, brand, model, serial or room"
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label>
              Filter by room
              <select
                value={filters.room}
                onChange={(e) => update({ room: e.target.value })}
              >
                <option value="">All rooms</option>
                <option value="none">Unassigned</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Category filter
              <select
                value={filters.category}
                onChange={(e) => update({ category: e.target.value })}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Sort by
              <select
                value={filters.order}
                onChange={(e) => update({ order: e.target.value })}
              >
                <option value="newest">Newest first</option>
                <option value="name">Name A–Z</option>
              </select>
            </label>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span aria-live="polite">
              {visible.length
                ? visible.length + " results"
                : "No matching items."}
            </span>
            <button
              className="underline text-brand"
              onClick={() => update(initial)}
            >
              Clear filters
            </button>
          </div>
          {visible.slice(0, limit).map((item) => (
            <article key={item.id} className="asset">
              <details>
                <summary>
                  <span>
                    {item.name} · {byId.get(item.room_id ?? "") ?? "Unassigned"}
                  </span>
                  <ChevronDown aria-hidden size={18} />
                  <span className="col-span-2 text-sm text-muted font-normal">
                    {[
                      item.status === "repair" ? "Under repair" : null,
                      item.category,
                      item.brand,
                      item.model,
                      item.serial,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </summary>

                <dl className="grid gap-2 py-3 text-sm">
                  {[
                    [
                      "Purchase price",
                      item.price_minor === null
                        ? "Unknown"
                        : money.format(item.price_minor / 100),
                    ],
                    [
                      "Purchase date",
                      item.purchased_on
                        ? date.format(new Date(item.purchased_on))
                        : "Unknown",
                    ],
                    ["Retailer", item.retailer],
                    ["Condition", item.condition],
                    ["Notes", item.notes],
                  ].map(
                    ([label, value]) =>
                      value && (
                        <div key={label}>
                          <dt className="font-semibold">{label}</dt>
                          <dd className="whitespace-pre-wrap">{value}</dd>
                        </div>
                      ),
                  )}
                </dl>
                <details key={JSON.stringify(item)}>
                  <summary>Edit item</summary>
                  <ItemForm
                    item={item}
                    home={home}
                    rooms={rooms}
                    onSaved={() => {
                      update(initial);
                      announce("Changes saved.");
                    }}
                  />
                </details>
                {children(item)}
              </details>
              <a
                className="inline-block"
                aria-label={"Open passport for " + item.name}
                href={"/items/" + item.id}
              >
                Open passport
              </a>
            </article>
          ))}
          {visible.length > limit && (
            <button
              className="text-brand underline"
              onClick={() => show(limit + 20)}
            >
              Show more items
            </button>
          )}
        </>
      )}
    </section>
  );
}
