import { CalendarPlus } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { planColor } from "@/components/plan/colors";
import { download } from "@/components/plan/download";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { ASSETS, compare, historyOf, yearlyReminder } from "@/services/tools/riskPlan";
import { addMonths } from "@/services/tools/months";

const CLOSE = 5; // points either way that count as on track

function Bar({ mix }) {
  return (
    <div className="flex h-7 gap-[2px] overflow-hidden rounded-lg" aria-hidden="true">
      {ASSETS.map((a) => mix[a.key] > 0 && <span key={a.key} className="transition-[width] duration-500" style={{ width: `${mix[a.key]}%`, backgroundColor: planColor(a) }} />)}
    </div>
  );
}

/** What the visitor really owns, against the example mix. The reason to come back. */
export default function RiskHoldings({ holdings, level, onChange, fmt, symbol, isExample, now }) {
  const result = compare(holdings, level.mix);
  const shares = result?.rows[0];
  const off = shares ? shares.percent - shares.target : 0;
  const own = result && historyOf(result.own);

  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Does what you own match?</h2>
      <p className={`mt-1 max-w-[66ch] text-[13.5px] leading-6 ${muted}`}>
        {isExample ? "These are the example's holdings." : "Add up what you have today."} Mixes drift as prices move, so check again once a year.
      </p>
      <div className="mt-5 grid gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
        {ASSETS.map((a) => (
          <NumberBox key={a.key} label={a.label} prefix={symbol} value={holdings[a.key]} onChange={(v) => onChange({ ...holdings, [a.key]: v })} hint={a.hint} />
        ))}
      </div>

      {result && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2" role="status">
          <div className="space-y-4">
            <div>
              <p className={`mb-1.5 text-[13px] font-semibold ${ink}`}>What you own, {fmt(result.total)}</p>
              <Bar mix={result.own} />
            </div>
            <div>
              <p className={`mb-1.5 text-[13px] font-semibold ${ink}`}>The {level.label} example</p>
              <Bar mix={level.mix} />
            </div>
            <ul className={`flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] ${muted}`}>
              {result.rows.map((r) => (
                <li key={r.key}>
                  <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: planColor(r) }} />
                  {r.label} <span className="font-mono-tech">{r.percent.toFixed(0)}% / {r.target}%</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={`p-4 sm:p-5 ${panel}`}>
            <p className={`text-[16px] font-bold leading-snug ${Math.abs(off) <= CLOSE ? green : ink}`}>
              {Math.abs(off) <= CLOSE
                ? "Your shares are close to your limit."
                : off > 0
                  ? `You hold ${fmt(shares.gap)} more in shares than your limit.`
                  : `You hold ${fmt(-shares.gap)} less in shares than your limit.`}
            </p>
            <p className={`mt-1.5 text-[13.5px] leading-6 ${muted}`}>
              {off < -CLOSE
                ? "That's fine if it's on purpose. The limit is a ceiling, not a target, though money you won't need for many years may grow less."
                : off > CLOSE
                  ? "New savings going into the other parts can close the gap over time, without selling. Selling can mean tax and fees."
                  : "Nothing to change on this measure."}
            </p>
            <p className={`mt-2 text-[13.5px] leading-6 ${muted}`}>
              In {own.worstYear}, the worst year for a mix like yours, it fell {Math.abs(own.worst).toFixed(0)}%. On what you own, that&apos;s{" "}
              <strong className={ink}>{fmt((result.total * Math.abs(Math.min(0, own.worst))) / 100)}</strong>.
            </p>
          </div>
        </div>
      )}
      {!isExample && (
        <button
          type="button"
          onClick={() => download("mix-check.ics", yearlyReminder(addMonths(now, 12)), "text/calendar")}
          className={`mt-5 inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111814]/15 px-4 text-[13px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
        >
          <CalendarPlus size={15} /> Remind me every year
        </button>
      )}
    </div>
  );
}
