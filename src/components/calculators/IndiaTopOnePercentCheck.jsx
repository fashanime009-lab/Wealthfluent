import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { BAND_LABEL, INDIA_TOP, indiaBand, parseRupees, rupeesShort } from "@/data/indiaTopOnePercent";
import { SITE_URL } from "@/components/seo/Seo";
import ShareResult from "@/components/share/ShareResult";
import { drawStatShareCard } from "@/components/share/drawStatShareCard";

const fieldClass =
  "w-full bg-transparent px-2 py-2.5 font-mono-tech text-[15px] tabular-nums text-[#111814] outline-none dark:text-[#eef1ec]";
const boxClass =
  "mt-2 flex items-center border border-[#111814]/15 focus-within:border-[#047857] dark:border-[#eef1ec]/15 dark:focus-within:border-[#34d399]";
const labelClass = "text-[13px] font-medium text-[#111814]/70 dark:text-[#eef1ec]/70";
const textClass = "text-[14px] leading-6 text-[#111814]/75 dark:text-[#eef1ec]/75";
const strongClass = "font-semibold text-[#111814] dark:text-[#eef1ec]";

// Bands worth sharing: being in the top 10% or higher.
const SHAREABLE = ["top0.01", "top0.1", "top1", "top10"];
const RANK = ["bottom50", "middle40", "top10", "top1", "top0.1", "top0.01"];

function Result({ kind, amount, result }) {
  const noun = kind === "income" ? "income" : "wealth";
  const avg = INDIA_TOP[kind].average;
  return (
    <div className="space-y-2">
      <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#111814]/55 dark:text-[#eef1ec]/50">By {noun}</p>
      <p className="font-display text-[24px] font-extrabold leading-tight text-[#047857] dark:text-[#34d399]">
        {BAND_LABEL[result.band]} <span className="text-[16px] font-semibold text-[#111814]/70 dark:text-[#eef1ec]/70">of Indian adults</span>
      </p>
      {result.timesAverage > 0 && (
        <p className={textClass}>
          {rupeesShort(amount)} is <strong className={strongClass}>{result.timesAverage.toFixed(1)}×</strong> the average adult&apos;s {noun} of{" "}
          {rupeesShort(avg)}.
        </p>
      )}
      {result.next && (
        <p className={textClass}>
          The {BAND_LABEL[result.next.band].toLowerCase()} starts at <strong className={strongClass}>{rupeesShort(result.next.cutoff)}</strong>,{" "}
          {rupeesShort(result.next.gap)} more.
        </p>
      )}
    </div>
  );
}

/**
 * Places a yearly income and/or a net worth (INR, per adult) among Indian
 * adults, using the World Inequality Lab's 2022-23 thresholds. Embedded in
 * /am-i-in-the-top-1-percent-india. Always rupees, so the site's currency
 * setting doesn't apply.
 */
export default function IndiaTopOnePercentCheck() {
  const id = useId();
  const [incomeRaw, setIncomeRaw] = useState("");
  const [wealthRaw, setWealthRaw] = useState("");
  const income = parseRupees(incomeRaw);
  const wealth = parseRupees(wealthRaw);
  const incomeResult = income === null ? null : indiaBand("income", income);
  const wealthResult = wealth === null ? null : indiaBand("wealth", wealth);

  const problems = [];
  if (income !== null && !incomeResult) problems.push("Enter a yearly income above zero, for example 12,00,000 or 12 lakh.");
  if (wealth !== null && !wealthResult) problems.push("Enter your net worth as a number, for example 45,00,000, 45 lakh or 1.2 crore.");

  // Share whichever result ranks higher, if it's top 10% or better.
  const candidates = [
    incomeResult && { kind: "income", band: incomeResult.band },
    wealthResult && { kind: "wealth", band: wealthResult.band },
  ].filter(Boolean);
  const best = candidates.sort((a, b) => RANK.indexOf(b.band) - RANK.indexOf(a.band))[0];
  const share = best && SHAREABLE.includes(best.band) ? best : null;

  return (
    <div className="border border-[#111814]/12 bg-[#ffffff] p-6 dark:border-[#eef1ec]/12 dark:bg-[#0b1210] sm:p-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-income`} className={labelClass}>
            Your yearly income before tax
          </label>
          <div className={boxClass}>
            <span className="pl-3 font-mono-tech text-[15px] text-[#111814]/55 dark:text-[#eef1ec]/50" aria-hidden="true">
              ₹
            </span>
            <input
              id={`${id}-income`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="e.g. 12,00,000 or 12 lakh"
              value={incomeRaw}
              onChange={(e) => setIncomeRaw(e.target.value)}
              aria-describedby={`${id}-note`}
              className={fieldClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-wealth`} className={labelClass}>
            Your net worth <span className="font-normal opacity-70">(optional)</span>
          </label>
          <div className={boxClass}>
            <span className="pl-3 font-mono-tech text-[15px] text-[#111814]/55 dark:text-[#eef1ec]/50" aria-hidden="true">
              ₹
            </span>
            <input
              id={`${id}-wealth`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="e.g. 45 lakh or 1.2 crore"
              value={wealthRaw}
              onChange={(e) => setWealthRaw(e.target.value)}
              aria-describedby={`${id}-note`}
              className={fieldClass}
            />
          </div>
        </div>
      </div>
      <p className="mt-3 text-[12.5px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">
        Married or sharing finances? Split your household&apos;s income and net worth equally between its adults, as the data does.
      </p>

      <div aria-live="polite" className="mt-5 space-y-5">
        {!incomeResult && !wealthResult && problems.length === 0 && (
          <p className={textClass}>Enter your income, your net worth or both to see where you stand among India&apos;s 92 crore adults.</p>
        )}
        {problems.map((p) => (
          <p key={p} className={textClass}>
            {p}
          </p>
        ))}
        {incomeResult && <Result kind="income" amount={income} result={incomeResult} />}
        {wealthResult && <Result kind="wealth" amount={wealth} result={wealthResult} />}
      </div>

      {share && (
        <div className="mt-6">
          <ShareResult
            title="Share where you stand"
            privacyNote="The card and link share only your group, never the amounts you entered."
            shareUrl={`${SITE_URL}/am-i-in-the-top-1-percent-india`}
            shareText={`I'm in the ${BAND_LABEL[share.band].toLowerCase()} of Indian adults by ${share.kind}. Where do you stand?`}
            drawCard={(ctx, size) =>
              drawStatShareCard(ctx, size, {
                eyebrow: "I'm in India's top",
                big: BAND_LABEL[share.band].replace("Top ", ""),
                bigSub: `of adults by ${share.kind}`,
                line: `That's where my ${share.kind} puts me among India's 92 crore adults.`,
                source: `Data: World Inequality Lab, India ${INDIA_TOP.YEAR}, per adult.`,
                cta: "Where do you stand? Free, no signup",
              })
            }
            fileName="finaiw-india-top-percent.png"
            analyticsContext="india_top_percent"
          />
        </div>
      )}

      <Link
        to="/income-percentile"
        className="mt-6 inline-flex h-11 items-center bg-[#047857] px-5 text-[13.5px] font-semibold text-white transition hover:bg-[#065f46] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] dark:bg-[#34d399] dark:text-[#052e22] dark:hover:bg-[#6ee7b7]"
      >
        See your global rank →
      </Link>

      <p id={`${id}-note`} className="mt-5 border-t border-[#111814]/10 pt-4 text-[12px] leading-5 text-[#111814]/60 dark:border-[#eef1ec]/10 dark:text-[#eef1ec]/50">
        Based on World Inequality Lab estimates for {INDIA_TOP.YEAR}, per adult aged 20+, in 2022 rupees. Net worth = everything you own minus
        everything you owe.
      </p>
    </div>
  );
}
