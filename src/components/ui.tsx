import type { LucideIcon } from "lucide-react";

export function Status({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "due" | "late" | "ok";
}) {
  return <span className={`status ${tone}`}>{children}</span>;
}
export function Row({
  icon: Icon,
  title,
  detail,
  children,
}: {
  icon: LucideIcon;
  title: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-4">
      <span className="icon">
        <Icon aria-hidden size={22} />
      </span>
      <div className="min-w-32 flex-1">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted">{detail}</p>
      </div>
      {children}
    </li>
  );
}
