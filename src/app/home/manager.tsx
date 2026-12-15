"use client";
import { useActionState, useState } from "react";
import { DoorOpen, Boxes, Settings } from "lucide-react";
import { save } from "./actions";

type Room = { id: string; name: string };
type Item = Room & { room_id: string | null };

function Editor({
  children,
  action,
  label,
  id,
  confirm,
}: {
  children?: React.ReactNode;
  action: string;
  label: string;
  id?: string;
  confirm?: string;
}) {
  const [message, submit, pending] = useActionState(save, "");
  return (
    <form
      action={submit}
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      <input type="hidden" name="intent" value={action} />
      {id && <input type="hidden" name="id" value={id} />}
      {children}
      <button disabled={pending} className={confirm ? "text-late" : "primary"}>
        {pending ? "Saving…" : label}
      </button>
      <span role="status" className="empty:hidden text-sm">
        {message}
      </span>
    </form>
  );
}

export function Manager({
  home,
  rooms,
  items,
}: {
  home: Room & { locale: string; timezone: string };
  rooms: Room[];
  items: Item[];
}) {
  const [query, setQuery] = useState("");
  const byId = new Map(rooms.map((room) => [room.id, room.name]));
  const visible = items.filter((item) =>
    [item.name, byId.get(item.room_id ?? "") ?? "Unassigned"].some((text) =>
      text.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  function picker(value: string | null, label: string) {
    return (
      <label>
        {label}
        <select name="room_id" defaultValue={value ?? ""}>
          <option value="">Unassigned</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <>
      <section>
        <h2>
          <DoorOpen aria-hidden />
          Rooms · {rooms.length}
        </h2>
        {!rooms.length && (
          <p>Add your first room to group items by location.</p>
        )}
        {rooms.map((room) => (
          <details key={room.id}>
            <summary>
              {room.name} · {items.filter((i) => i.room_id === room.id).length}
            </summary>
            <Editor action="rename" id={room.id} label="Rename room">
              <label>
                Room name
                <input
                  required
                  name="name"
                  maxLength={80}
                  defaultValue={room.name}
                />
              </label>
            </Editor>
            <Editor
              action="remove"
              id={room.id}
              label="Remove room"
              confirm={
                "Remove " + room.name + "? Its items will become unassigned."
              }
            />
          </details>
        ))}
        <Editor action="room" label="Add room">
          <label>
            New room
            <input name="name" placeholder="Kitchen" required maxLength={80} />
          </label>
        </Editor>
      </section>
      <section>
        <h2>
          <Boxes aria-hidden />
          Items · {items.length}
        </h2>
        <details>
          <summary>Add an item</summary>
          <Editor action="item" label="Save item">
            <label>
              Item name
              <input name="name" required maxLength={80} />
            </label>
            {picker(null, "Room")}
          </Editor>
        </details>
        {items.length ? (
          <>
            <label>
              Search items or rooms
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {!visible.length && <p role="status">No matching items.</p>}
            {visible.map((item) => (
              <details key={item.id}>
                <summary>
                  {item.name} · {byId.get(item.room_id ?? "") ?? "Unassigned"}
                </summary>
                <Editor
                  key={item.room_id}
                  action="move"
                  label="Move item"
                  id={item.id}
                >
                  {picker(item.room_id, "Move to")}
                </Editor>
              </details>
            ))}
          </>
        ) : (
          <p>No items yet.</p>
        )}
      </section>
      <section>
        <h2>
          <Settings aria-hidden />
          Preferences
        </h2>
        <Editor action="preferences" label="Save preferences">
          <label>
            Household name
            <input
              name="name"
              required
              maxLength={80}
              defaultValue={home.name}
            />
          </label>
          <label>
            Locale
            <select name="locale" defaultValue={home.locale}>
              {["en-IN", "en-GB", "en-US"].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
          <label>
            Time zone
            <select name="timezone" defaultValue={home.timezone}>
              {["Asia/Kolkata", "UTC", "Europe/London", "America/New_York"].map(
                (t) => (
                  <option key={t}>{t}</option>
                ),
              )}
            </select>
          </label>
        </Editor>
      </section>
    </>
  );
}
