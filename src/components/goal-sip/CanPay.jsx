import { ArrowRight } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";
import { waysOn } from "@/services/calculators/goalSip";

/** What to change when the SIP is more than the visitor can pay. */
export default function CanPay({ goal, needed, amount, setAmount, source, maxYears, onChange, symbol, fmt }) {
  const { years, price, inflation, step } = goal;
  const enough = amount >= needed - 0.5;
  const ways = waysOn(goal, amount);
  // Rounded down to three figures, so it's a price someone would say.
  const unit = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, ways.price))) - 2);
  const lowered = Math.floor(ways.price / unit) * unit;
  const onTime = ways.months !== null && ways.months <= years * 12;
  const later = ways.months === null ? null : Math.ceil(ways.months / 12);
  const early = onTime ? years * 12 - ways.months : 0;
  const options = [
    {
      key: "time",
      label: "Take longer",
      result: ways.months === null ? "Not on this amount" : `${inYears(ways.months)} instead of ${inYears(years * 12)}`,
      note: ways.months === null ? "The price rises faster than the savings, or it takes over 50 years." : inflation > 0 ? "Counts the price rising for longer too." : null,
      apply: later !== null && later <= maxYears ? () => onChange({ years: later }) : null,
    },
    {
      key: "goal",
      label: "Make the goal smaller",
      result: lowered > 0 ? `${fmt(lowered)}${inflation > 0 ? " in today's price" : ""}` : "Nothing yet on this amount",
      note: `About ${Math.round((lowered / price) * 100)}% of what you wanted, on the same date.`,
      apply: lowered > 0 ? () => onChange({ price: lowered }) : null,
    },
    {
      key: "raise",
      label: "Raise it every year",
      result: ways.step === null ? "No raise up to 50% is enough" : `By ${ways.step}% a year`,
      note: ways.step === null ? "Try one of the other two first." : `Same goal, same date. The last year's SIP would be ${fmt(amount * (1 + ways.step / 100) ** (years - 1))} a month.`,
      apply: ways.step === null ? null : () => onChange({ step: ways.step }),
    },
  ];
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[22px] font-bold tracking-[-0.015em] ${ink}`}>What can you really pay?</h2>
      <p className={`mt-1 max-w-[70ch] text-[13.5px] leading-6 ${muted}`}>If the monthly amount is too much, don&apos;t give up and don&apos;t just hope for a higher return. One of three things can change.</p>
      <div className="mt-5 max-w-[320px]">
        <NumberBox label="I can pay each month" prefix={symbol} value={Math.round(amount)} onChange={setAmount} hint={source} />
      </div>
      {!(amount > 0) ? (
        <p className={`mt-5 text-[14px] ${muted}`}>Enter an amount to see what it can do.</p>
      ) : enough ? (
        <p aria-live="polite" className={`mt-5 text-[15px] leading-6 ${ink}`}>
          <strong className={green}>That&apos;s enough.</strong>{" "}
          {amount - needed >= 1 ? `It's ${fmt(amount - needed)} a month more than you need` : "It's just what you need"}
          {early > 0 ? `, and gets you there ${inYears(early)} early.` : "."}
        </p>
      ) : (
        <>
          <p aria-live="polite" className={`mt-5 text-[15px] leading-6 ${ink}`}>
            You&apos;re <strong>{fmt(needed - amount)} a month</strong> short. Choose what to change:
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
            {options.map((o) => (
              <li key={o.key} className={`flex flex-col p-5 ${panel}`}>
                <span className={`text-[13.5px] font-semibold ${muted}`}>{o.label}</span>
                <span className={`font-display mt-1 text-[19px] font-bold leading-6 ${ink}`}>{o.result}</span>
                {o.note && <span className={`mt-1.5 text-[13px] leading-5 ${muted}`}>{o.note}</span>}
                {o.apply && (
                  <button type="button" onClick={o.apply} aria-label={`Try it: ${o.label}`} className={`mt-auto inline-flex h-10 items-center gap-1 self-start pt-3 text-[13.5px] font-bold ${green}`}>
                    Try it <ArrowRight size={14} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {step > 0 && !enough && <p className={`mt-3 text-[12.5px] ${muted}`}>All of these keep raising the SIP {step}% a year, as you entered.</p>}
    </div>
  );
}
