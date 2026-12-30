import SliderField from "@/components/calculators/SliderField";
import NumberBox from "@/components/plan/NumberBox";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { againstPay } from "@/services/calculators/stepUp";
import { RAISES, START } from "./colors";

const percent = (v) => `${v < 0.1 ? Number((v * 100).toFixed(1)) : Math.round(v * 100)}%`;

function verdict({ rows, tight }) {
  const [first, last] = [rows[0], rows.at(-1)];
  const over = rows.find((r) => r.sip > r.pay);
  if (over) return { ok: false, title: over.year === 1 ? "The SIP is more than your pay" : `By year ${over.year}, the SIP is more than your pay`, text: "This plan can't be kept up on this pay. Try a smaller raise or a smaller start." };
  if (tight) return { ok: false, title: `From year ${tight}, the raise is bigger than your pay rise`, text: "You'd have to spend less than the year before to keep it up." };
  if (last.share > first.share + 0.005) return { ok: true, title: "Your pay rises cover every raise", text: `But the SIP grows faster than your pay, from ${percent(first.share)} of it to ${percent(last.share)}.` };
  return { ok: true, title: "Your pay can keep up", text: last.share < first.share - 0.005 ? `The SIP goes from ${percent(first.share)} of your pay down to ${percent(last.share)}, so there may be room to raise it more.` : `The SIP stays at about ${percent(first.share)} of your pay the whole way.` };
}

/** Whether the visitor's pay can carry the raises, year by year. */
export default function PayCheck({ amounts, pay, setPay, rise, setRise, source, onMatch, symbol, fmt }) {
  const check = againstPay({ amounts, pay, rise });
  const { rows } = check;
  const says = verdict(check);
  const next = rows[1];
  const most = Math.max(...rows.map((r) => r.share));
  const taken = next && next.payRise > 0 ? Math.min(1, next.sipRise / next.payRise) : null;
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[22px] font-bold tracking-[-0.015em] ${ink}`}>Can your pay keep up?</h2>
      <p className={`mt-1 max-w-[70ch] text-[13.5px] leading-6 ${muted}`}>A step-up plan only works if you can still pay the last step. Here are your raises next to your pay rises.</p>
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-9">
        <div className="space-y-6">
          <NumberBox label="Your take-home pay a month" prefix={symbol} value={Math.round(pay)} onChange={setPay} hint={source} />
          <SliderField label="Your pay goes up each year by" value={rise} onChange={setRise} min={0} max={25} step={0.5} suffix="%" hint="Sample value. Enter your own." />
        </div>
        {pay > 0 ? (
          <div>
            <div aria-live="polite">
              <p className={`font-display text-[19px] font-bold leading-6 ${says.ok ? green : "text-[#b4371f] dark:text-[#f08a75]"}`}>{says.title}</p>
              <p className={`mt-1 text-[14px] leading-6 ${ink}`}>{says.text}</p>
            </div>
            {taken !== null && (
              <div className={`mt-4 px-4 py-3.5 ${panel}`}>
                <p className={`text-[13.5px] leading-5 ${ink}`}>
                  Next year&apos;s pay rise is <strong>{fmt(next.payRise)}</strong> a month. The SIP takes {fmt(next.sipRise)}
                  {next.sipRise <= next.payRise ? `, and you keep ${fmt(next.payRise - next.sipRise)}.` : ", which is more than all of it."}
                </p>
                <div className="mt-2.5 flex h-3 gap-[2px] overflow-hidden rounded-full" aria-hidden="true">
                  {taken > 0 && <span style={{ width: `${taken * 100}%`, backgroundColor: RAISES }} />}
                  {taken < 1 && <span className="flex-1" style={{ backgroundColor: START }} />}
                </div>
                <div className={`mt-2 flex flex-wrap gap-x-4 text-[12px] ${muted}`} aria-hidden="true">
                  <span><i className="mr-1.5 inline-block h-2 w-2 rounded-[2px]" style={{ backgroundColor: RAISES }} />To the SIP</span>
                  <span><i className="mr-1.5 inline-block h-2 w-2 rounded-[2px]" style={{ backgroundColor: START }} />Yours to spend</span>
                </div>
              </div>
            )}
            <p className={`mt-5 text-[12.5px] font-semibold ${ink}`}>How much of your pay the SIP takes</p>
            <div className="mt-2 flex h-24 items-end gap-[2px]" role="img" aria-label={`The SIP takes ${percent(rows[0].share)} of your pay in year 1 and ${percent(rows.at(-1).share)} in year ${rows.length}.`}>
              {rows.map((r) => (
                <span key={r.year} title={`Year ${r.year}: ${percent(r.share)}`} className="min-w-0 flex-1 rounded-t-[4px]" style={{ height: `${Math.max(2, (r.share / most) * 100)}%`, backgroundColor: RAISES }} />
              ))}
            </div>
            <div className={`mt-1.5 flex justify-between text-[12.5px] ${muted}`}>
              <span>Year 1: <strong className={ink}>{percent(rows[0].share)}</strong></span>
              {rows.length > 1 && <span>Year {rows.length}: <strong className={ink}>{percent(rows.at(-1).share)}</strong></span>}
            </div>
            {onMatch && (
              <button type="button" onClick={onMatch} className={`mt-4 h-10 rounded-full border border-[#111814]/15 px-4 text-[13px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}>
                Match my pay: raise it {rise}% a year
              </button>
            )}
          </div>
        ) : (
          <p className={`self-center text-[14px] leading-6 ${muted}`}>Enter your pay to see how much of it the SIP takes each year.</p>
        )}
      </div>
    </div>
  );
}
