import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { CHECKED, OFFICIAL, TAX_WHO } from "@/data/taxDatesIndia";
import { taxIn } from "@/services/tools/moneyCalendar";
import { monthName } from "@/services/tools/months";

/** India's income tax dates, for the kind of income the visitor has. */
export default function TaxDates({ tax, months, today, onChange }) {
  const dates = months.flatMap((month, i) => taxIn(tax, month).filter((t) => !(i === 0 && t.day < today)).map((t) => ({ ...t, month })));
  return (
    <section className={`p-5 sm:p-6 ${card}`} aria-labelledby="tax-title">
      <h2 id="tax-title" className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Income tax dates, India</h2>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Your income">
        {TAX_WHO.map((w) => (
          <button
            key={w.id}
            type="button"
            aria-pressed={tax.who === w.id}
            onClick={() => onChange({ ...tax, who: w.id })}
            className={`h-10 rounded-full px-4 text-[13.5px] font-semibold transition ${tax.who === w.id ? "bg-[#047857] text-white" : `bg-[#111814]/5 hover:bg-[#111814]/10 dark:bg-[#eef1ec]/10 dark:hover:bg-[#eef1ec]/15 ${ink}`}`}
          >
            {w.label}
          </button>
        ))}
      </div>
      {tax.who !== "none" && (
        <>
          <label className={`mt-4 flex items-start gap-3 text-[14px] leading-6 ${ink}`}>
            <input type="checkbox" checked={tax.advance} onChange={(e) => onChange({ ...tax, advance: e.target.checked })} className="mt-1 h-[18px] w-[18px] flex-none accent-[#047857]" />
            <span>
              I pay advance tax
              <span className={`block text-[13px] leading-5 ${muted}`}>
                Usually needed when your tax for the year, after TDS, is ₹10,000 or more.{tax.who === "business" && " On the presumptive scheme, you can pay it all by 15 March."}
              </span>
            </span>
          </label>
          <ul className="mt-4 space-y-1.5">
            {dates.map((t) => (
              <li key={`${t.id}${t.month}`} className={`flex items-baseline justify-between gap-3 px-3.5 py-2.5 ${panel}`}>
                <span className={`text-[14px] font-semibold leading-5 ${ink}`}>{t.name}</span>
                <span className={`font-mono-tech flex-none text-[13px] tabular-nums ${muted}`}>{t.day} {monthName(t.month, "short")}</span>
              </li>
            ))}
          </ul>
          <p className={`mt-3 text-[13px] leading-5 ${muted}`}>
            Checked on {CHECKED}. The government sometimes moves a date, and audited accounts have a later one, so confirm on the{" "}
            <a href={OFFICIAL} target="_blank" rel="noreferrer" className={`font-semibold underline underline-offset-4 ${green}`}>income tax site</a>.
          </p>
        </>
      )}
    </section>
  );
}
