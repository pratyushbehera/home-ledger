import {
  BookOpen,
  House,
  Boxes,
  Plus,
  CalendarCheck,
  Settings2,
  LogOut,
  Search,
  DoorOpen,
  Files,
} from "lucide-react";
import { signOut } from "../../app/actions";
const links = [
  ["Home", "today", House],
  ["Assets", "assets", Boxes],
  ["Add", "add", Plus],
  ["Tasks", "tasks", CalendarCheck],
  ["More", "more", Settings2],
] as const;
export function Shell({
  view,
  children,
}: {
  view: string;
  children: React.ReactNode;
}) {
  return (
    <div className="workspace">
      <header>
        <a className="brand" href="/home">
          <BookOpen aria-hidden />
          HomeLedger
        </a>
        <form action={signOut}>
          <button className="flex items-center gap-2 text-brand font-semibold px-2">
            <LogOut aria-hidden size={18} />
            Sign out
          </button>
        </form>
      </header>
      <nav aria-label="Household">
        {links.map(([label, key, Icon]) => (
          <a
            key={key}
            href={key === "today" ? "/home" : "/home?view=" + key}
            aria-current={view === key ? "page" : undefined}
            className={key === "add" ? "create" : ""}
          >
            <Icon size={21} aria-hidden />
            {label}
          </a>
        ))}
      </nav>
      <main className="account dashboard">{children}</main>
    </div>
  );
}
export function QuickActions({ search }: { search: boolean }) {
  return (
    <div className="shortcuts">
      <a href="/home?view=add">
        <Plus />
        Quick add
      </a>
      {search && (
        <>
          <a href="/home?view=find">
            <Search />
            Find item
          </a>
          <a href="/home?view=documents">
            <Files />
            Documents
          </a>
        </>
      )}
      <a href="/home?view=more">
        <DoorOpen />
        Rooms
      </a>
    </div>
  );
}
