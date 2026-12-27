import NumberBox from "@/components/plan/NumberBox";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { monthName } from "@/services/tools/months";

/** The bills that don't come monthly, and the pot that pays them. */
export default function SetAside({ plan, sums, today, symbol, fmt, onPot }) {
  const bills = sums.year.flatMap((m, i) => m.items.filter((e) => e.kind !== "in" && e.every !== 1 && !(i === 0 && e.day > 0 && e.day < today)).map((e) => ({ ...e, on: m.month })));
  return (
    <section className={`p-5 sm:p-6 ${card}`} aria-labelledby="aside-title">
      <h2 id="aside-title" className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Money to set aside</h2>
      {bills.length === 0 ? (
        <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>Bills that don&apos;t come every month show up here, with what to put away for them.</p>
      ) : (
        <>
          <p className={`mt-1 text-[14px] leading-6 ${muted}`}>
            Put <strong className={green}>{fmt(sums.aside.monthly)}</strong> a month in a separate savings account and pay these from it.
          </p>
          <ul className="mt-4 space-y-1.5">
            {bills.slice(0, 8).map((b) => (
              <li key={`${b.id}${b.on}`} className={`flex items-center justify-between gap-3 px-3.5 py-2.5 ${panel}`}>
                <span className="min-w-0">
                  <span className={`block break-words text-[14px] font-semibold ${ink}`}>{b.name || "Unnamed"}</span>
                  <span className={`block text-[12.5px] ${muted}`}>{b.day ? `${b.day} ` : ""}{monthName(b.on)}</span>
                </span>
                <span className={`font-mono-tech flex-none text-[14px] font-semibold tabular-nums ${ink}`}>{fmt(b.amount)}</span>
              </li>
            ))}
          </ul>
          {bills.length > 8 && <p className={`mt-2 text-[12.5px] ${muted}`}>and {bills.length - 8} more in the next 12 months</p>}
          <div className="mt-4">
            <NumberBox label="Already put aside for these" prefix={symbol} value={plan.pot} onChange={onPot} hint="Update it when you add money or pay one of these bills." />
          </div>
        </>
      )}
    </section>
  );
}
