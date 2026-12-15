import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { parseIncome, topIncomeBand, topIncomeMedian } from "@/data/topIncomeByCountry";
import { SITE_URL } from "@/components/seo/Seo";
import ShareResult from "@/components/share/ShareResult";
import { drawStatShareCard } from "@/components/share/drawStatShareCard";

const textClass = "text-[14px] leading-6 text-[#111814]/75 dark:text-[#eef1ec]/75";
const strongClass = "font-semibold text-[#111814] dark:text-[#eef1ec]";

// Groups worth sharing: the top 10% or higher.
const SHAREABLE = ["Top 0.01%", "Top 0.1%", "Top 1%", "Top 2%", "Top 5%", "Top 10%"];

/**
 * Places one yearly income on a country's top-income ladder (a
 * TOP_INCOME entry from src/data/topIncomeByCountry.js). Always in that
 * country's currency, so the site's currency setting doesn't apply.
 */
export default function TopIncomeCheck({ data }) {
  const id = useId();
  const [raw, setRaw] = useState("");
  const income = parseIncome(raw);
  const result = income === null ? null : topIncomeBand(data, income);
  const money = (n) =>
    new Intl.NumberFormat(data.locale, { style: "currency", currency: data.currency, maximumFractionDigits: 0 }).format(n);

  let message = null;
  if (income === null) message = `Enter your yearly income to see where it ranks among ${data.group} in ${data.place}.`;
  else if (!result) message = `Enter an income above zero, for example ${data.placeholder.replace("e.g. ", "")}.`;

  const shareable = result && SHAREABLE.includes(result.label);

  return (
    <div className="border border-[#111814]/12 bg-[#ffffff] p-6 dark:border-[#eef1ec]/12 dark:bg-[#0b1210] sm:p-7">
      <label htmlFor={`${id}-income`} className="text-[13px] font-medium text-[#111814]/70 dark:text-[#eef1ec]/70">
        {data.incomeLabel}
      </label>
      <div className="mt-2 flex items-center border border-[#111814]/15 focus-within:border-[#047857] dark:border-[#eef1ec]/15 dark:focus-within:border-[#34d399]">
        <span className="pl-3 font-mono-tech text-[15px] text-[#111814]/55 dark:text-[#eef1ec]/50" aria-hidden="true">
          {data.symbol}
        </span>
        <input
          id={`${id}-income`}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={data.placeholder}
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          aria-describedby={`${id}-hint`}
          className="w-full bg-transparent px-2 py-2.5 font-mono-tech text-[15px] tabular-nums text-[#111814] outline-none dark:text-[#eef1ec]"
        />
      </div>
      <p id={`${id}-hint`} className="mt-3 text-[12.5px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">
        {data.hint}
      </p>

      <div aria-live="polite" className="mt-5">
        {message && <p className={textClass}>{message}</p>}

        {result && (
          <div className="space-y-2">
            <p className="font-display text-[24px] font-extrabold leading-tight text-[#047857] dark:text-[#34d399]">
              {result.label}{" "}
              <span className="text-[16px] font-semibold text-[#111814]/70 dark:text-[#eef1ec]/70">of {data.group}</span>
            </p>
            <p className={textClass}>
              {money(income)} is <strong className={strongClass}>{result.timesMedian.toFixed(1)}×</strong> {data.medianNoun} of{" "}
              {money(topIncomeMedian(data))}.
            </p>
            {result.next && (
              <p className={textClass}>
                The {result.next.label.toLowerCase()} starts at <strong className={strongClass}>{money(result.next.cutoff)}</strong>,{" "}
                {money(result.next.gap)} more a year.
              </p>
            )}
          </div>
        )}
      </div>

      {shareable && (
        <div className="mt-6">
          <ShareResult
            title="Share where you stand"
            privacyNote="The card and link share only your group, never the income you entered."
            shareUrl={`${SITE_URL}${data.path}`}
            shareText={`My income puts me in ${data.possessive} ${result.label.toLowerCase()}. Where do you stand?`}
            drawCard={(ctx, size) =>
              drawStatShareCard(ctx, size, {
                eyebrow: `I'm in ${data.possessive} top`,
                big: result.label.replace("Top ", ""),
                bigSub: data.shareGroup,
                line: `That's where my income puts me among ${data.group} in ${data.place}.`,
                source: `Data: ${data.source}`,
                cta: "Where do you stand? Free, no signup",
              })
            }
            fileName="finaiw-top-income.png"
            analyticsContext={`top_income_${data.currency.toLowerCase()}`}
          />
        </div>
      )}

      <Link
        to="/income-percentile"
        className="mt-6 inline-flex h-11 items-center bg-[#047857] px-5 text-[13.5px] font-semibold text-white transition hover:bg-[#065f46] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] dark:bg-[#34d399] dark:text-[#052e22] dark:hover:bg-[#6ee7b7]"
      >
        See your global rank →
      </Link>

      <p className="mt-5 border-t border-[#111814]/10 pt-4 text-[12px] leading-5 text-[#111814]/60 dark:border-[#eef1ec]/10 dark:text-[#eef1ec]/50">
        Based on {data.source}
      </p>
    </div>
  );
}
