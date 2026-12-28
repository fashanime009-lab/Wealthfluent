import { Link } from "react-router-dom";
import { AssetSelect } from "@/components/budget/ItemDetails";
import NumberBox from "@/components/plan/NumberBox";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { CRASH_YEAR, crashOn } from "@/services/tools/riskPlan";

const link = `font-semibold underline decoration-current/30 underline-offset-4 ${green}`;

/** The investments in the visitor's budget, and what a crash would do to each. */
export default function MyInvestments({ list, linked, onItem, onUse, onRide, symbol, fmt }) {
  const worth = list.reduce((sum, i) => sum + (i.worth ?? 0), 0);
  const change = list.reduce((sum, i) => sum + ((i.worth ?? 0) * crashOn(i.asset)) / 100, 0);
  const missing = list.filter((i) => !i.worth).length;
  const moved = (v) => `${v < 0 ? "−" : "+"}${fmt(Math.abs(v))}`;

  return (
    <section aria-labelledby="my-investments" className={`mt-4 p-5 sm:p-7 ${card}`}>
      <h2 id="my-investments" className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Your investments, from your budget</h2>
      <p className={`mt-1 max-w-[70ch] text-[13.5px] leading-6 ${muted}`}>
        {worth > 0
          ? `If ${CRASH_YEAR} happened again, your ${fmt(worth)} would be ${fmt(worth + change)} by the end of the year.`
          : "Your budget knows what you put in each month. Add what each one is worth today to put it through a crash."}{" "}
        What you enter here is saved in your budget too.
      </p>
      <ul className="mt-4 space-y-2">
        {list.map((i) => {
          const hit = ((i.worth ?? 0) * crashOn(i.asset)) / 100;
          return (
            <li key={i.id} className={`grid grid-cols-2 items-center gap-x-3 gap-y-2 p-3.5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] ${panel}`}>
              <p className="col-span-2 min-w-0 md:col-span-1">
                <span className={`block break-words text-[14.5px] font-semibold ${ink}`}>{i.name || "Unnamed"}</span>
                {i.monthly > 0 && <span className={`block text-[12.5px] ${muted}`}>{fmt(i.monthly)} a month</span>}
              </p>
              <NumberBox label={`${i.name || "Unnamed"}, worth today`} hideLabel prefix={symbol} value={i.worth ?? 0} onChange={(v) => onItem(i.id, { worth: v || null })} />
              <AssetSelect value={i.asset} name={i.name || "Unnamed"} onChange={(asset) => onItem(i.id, { asset })} />
              <p className={`col-span-2 text-[13px] md:col-span-1 md:text-right ${muted}`}>
                {i.worth > 0 ? <>In a year like {CRASH_YEAR}: <span className={`whitespace-nowrap font-mono-tech font-semibold ${hit < 0 ? "text-[#b42318] dark:text-[#ff8a73]" : green}`}>{moved(hit)}</span></> : "Add what it's worth"}
              </p>
            </li>
          );
        })}
      </ul>
      {worth > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button type="button" onClick={linked ? onRide : onUse} className="min-h-11 rounded-full bg-[#047857] px-6 py-2 text-[14px] font-bold text-white transition hover:bg-[#065f46]">
            {linked ? "Play the crash test with my money" : `Use my ${fmt(worth)} in this test`}
          </button>
          <p className={`text-[13px] leading-5 ${muted}`}>{missing > 0 && `${missing} without a value ${missing === 1 ? "isn't" : "aren't"} counted. `}<Link to="/budget-planner" className={link}>Open my budget</Link></p>
        </div>
      )}
      <p className={`mt-3 text-[12.5px] leading-5 ${muted}`}>Uses US shares, US bonds and gold in dollars. Your own funds may do better or worse.</p>
    </section>
  );
}
