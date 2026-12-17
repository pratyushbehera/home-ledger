import { History, Wallet } from "lucide-react";
import type { Home } from "../inventory/model";
import { formatAmount } from "../service/model";
import type { overview } from "./model";
type Props = {
  data: ReturnType<typeof overview>;
  home: Pick<Home, "currency" | "locale" | "timezone">;
};

export function Spending({
  data,
  home,
  drillDown = false,
}: Props & { drillDown?: boolean }) {
  const money = new Intl.NumberFormat(home.locale, {
    style: "currency",
    currency: home.currency,
  });
  const parts = [
    { label: "Purchases", amount: data.purchases, color: "bg-brand" },
    { label: "Maintenance", amount: data.maintenance, color: "bg-teal-500" },
    { label: "Repairs", amount: data.repairs, color: "bg-amber-500" },
  ];
  return (
    <section
      aria-label="Household spending"
      className="my-5 rounded-2xl bg-white border border-line p-5 space-y-4"
    >
      <h2 className="flex gap-2 items-center text-brand">
        <Wallet aria-hidden />
        Spending breakdown
      </h2>
      {!data.count ? (
        <p>No current items. Add an item or restore one to see spending.</p>
      ) : (
        <>
          <p className="text-2xl font-bold tracking-tight">
            {formatAmount(money, data.total)}
          </p>
          <p>
            {data.count} current {data.count === 1 ? "item" : "items"} ·{" "}
            {data.repairCount} under repair
          </p>
          {data.total !== null && data.total > 0n && (
            <div aria-hidden className="flex h-3 rounded-full overflow-hidden">
              {parts.map((p) => (
                <div
                  key={p.label}
                  className={p.color}
                  style={{ flexGrow: Number(p.amount) }}
                />
              ))}
            </div>
          )}
          <dl className="space-y-2">
            {parts.map((p) => (
              <div
                key={p.label}
                className="flex flex-wrap justify-between gap-1"
              >
                <dt className="flex items-center gap-2">
                  <span className={"size-3 rounded-full " + p.color} />
                  {p.label}
                </dt>
                <dd className="font-semibold">
                  {p.amount === null
                    ? "No amounts"
                    : formatAmount(money, p.amount)}
                </dd>
              </div>
            ))}
          </dl>
          {drillDown && (
            <details>
              <summary>Compare items</summary>
              <p className="text-sm text-muted my-2">
                Known purchases and service costs by item
              </p>
              {data.breakdown.map((row) => (
                <a
                  className="block !text-left"
                  href={"/items/" + row.id}
                  key={row.id}
                >
                  <span className="flex justify-between gap-2 flex-wrap">
                    {row.name}
                    <strong>{formatAmount(money, row.total)}</strong>
                  </span>
                  {data.total !== null &&
                    data.total > 0n &&
                    row.total !== null && (
                      <span
                        aria-hidden
                        className="block bg-teal-50 mt-1 rounded-full"
                      >
                        <span
                          className="block h-2 bg-brand rounded-full"
                          style={{
                            width:
                              Number((row.total * 10000n) / data.total) / 100 +
                              "%",
                          }}
                        />
                      </span>
                    )}
                </a>
              ))}
            </details>
          )}
          {(data.missingPrices > 0 || data.missingCosts > 0) && (
            <p className="rounded-xl bg-paper p-3 text-sm">
              Excluded from total · Missing purchase prices (
              {data.missingPrices}) · Missing service costs ({data.missingCosts}
              )
            </p>
          )}
        </>
      )}
    </section>
  );
}
export function Recent({
  data,
  home,
  preview = false,
}: Props & { preview?: boolean }) {
  const date = new Intl.DateTimeFormat(home.locale, {
    dateStyle: "medium",
    timeZone: home.timezone,
  });
  if (!data.recent.length) return null;
  return (
    <section aria-label="Recent activity" className="my-6">
      <h2 className="flex items-center gap-2">
        <History aria-hidden />
        Recent activity
      </h2>
      <div className="divide-y divide-line">
        {data.recent.map((e, index) => (
          <a
            key={index}
            className="flex flex-wrap gap-2 justify-between py-3 text-brand underline"
            href={preview ? "#" + e.asset_id : "/items/" + e.asset_id}
          >
            <span>
              {e.label} · {e.name}
            </span>
            <time className="text-sm text-muted" dateTime={e.created_at}>
              {date.format(new Date(e.created_at))}
            </time>
          </a>
        ))}
      </div>
    </section>
  );
}
