import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { card, green, ink, muted, stage } from "@/components/plan/styles";
import SipColumns from "@/components/sip/SipColumns";
import { sipYears } from "@/services/calculators/sip";
import { formatCurrency } from "@/utils/currency";
import SectionHead from "./SectionHead";

const oneDecimal = (v) => Math.round(v * 10) / 10;
const lasts = (months) => {
  const [n, word] = months >= 24 ? [oneDecimal(months / 12), "year"] : [oneDecimal(months), "month"];
  return `${n} ${word}${n === 1 ? "" : "s"}`;
};

function Answer({ to, state, question, value, bar, children }) {
  return (
    <Link
      to={to}
      state={state}
      className={`group flex flex-col justify-center p-5 transition hover:-translate-y-0.5 hover:border-[#047857]/40 motion-reduce:hover:translate-y-0 dark:hover:border-[#34d399]/40 sm:p-6 ${card}`}
    >
      <span className="flex items-start justify-between gap-3">
        <span className={`text-[14px] font-semibold ${ink}`}>{question}</span>
        <ArrowRight size={17} aria-hidden="true" className={`mt-0.5 flex-none transition-transform group-hover:translate-x-1 ${green}`} />
      </span>
      <span className={`font-display mt-1.5 text-[27px] font-extrabold leading-tight tracking-[-0.02em] tabular-nums ${green}`}>{value}</span>
      {bar !== undefined && (
        <span className="mt-2.5 block h-2 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10" aria-hidden="true">
          <span className="block h-full rounded-full bg-[#1fae7c] transition-[width] duration-500" style={{ width: `${Math.max(1, Math.min(100, bar * 100))}%` }} />
        </span>
      )}
      <span className={`mt-2 text-[13px] leading-5 ${muted}`}>{children}</span>
    </Link>
  );
}

/**
 * The page's second half of the answer: the four numbers above, put through
 * the site's own calculators. Each link opens with those numbers filled in.
 */
export default function MyAnswers({ me, answers }) {
  const { currency, age, income, saving, netWorth } = me;
  const { grow, home, free, cushion } = answers;
  const fmt = (v) => formatCurrency(Math.round(v), currency);
  const carry = (a) => ({ prefill: { currency, values: a.prefill } });
  const { plan } = grow;

  return (
    <section className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
      <SectionHead eyebrow="From the same four numbers" title="What your numbers already say" />
      <p className={`mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[14.5px] leading-6 ${muted}`}>
        <span>
          Age {age}, earning {fmt(income)} a month, saving {fmt(saving)}, with {fmt(netWorth)} so far.
        </span>
        <a href="#your-numbers" className={`font-semibold underline decoration-current/30 underline-offset-4 ${green}`}>
          Change them
        </a>
      </p>

      <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-[1.3fr_1fr] lg:gap-5">
        <div className={`flex flex-col ${stage}`}>
          <p className="font-display text-[17px] font-bold text-[#eef1ec]">
            {saving > 0 ? `Invest ${fmt(saving)} a month until you're ${grow.untilAge}` : "What saving every month could become"}
          </p>
          {saving > 0 ? (
            <>
              <p className="font-display mt-1 break-words text-[40px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[#34d399] sm:text-[56px]">{fmt(plan.value)}</p>
              <p className="mt-3 max-w-[56ch] text-[14.5px] leading-6 text-[#eef1ec]/80">
                You&apos;d have put in {fmt(plan.invested)}. At a steady {grow.rate}% a year, with prices rising {grow.inflation}%, it would buy what{" "}
                <strong className="font-semibold text-[#eef1ec]">{fmt(grow.today)}</strong> buys today. Real markets aren&apos;t steady: in US shares since 1928, the same savings ended anywhere from{" "}
                <strong className="font-semibold text-[#eef1ec]">{fmt(grow.worst)}</strong> to <strong className="font-semibold text-[#eef1ec]">{fmt(grow.best)}</strong>.
              </p>
              <div className="mt-auto pt-6">
                <SipColumns
                  columns={sipYears(plan.rows).map((y) => ({
                    key: y.year,
                    invested: y.invested,
                    value: y.value,
                    tick: grow.years <= 12 || (age + y.year) % 5 === 0 ? age + y.year : null,
                  }))}
                  label={`Your savings at each age, from ${age + 1} to ${grow.untilAge}: ${fmt(plan.invested)} put in, worth ${fmt(plan.value)}.`}
                />
              </div>
              <p className="mt-1 text-center text-[12.5px] text-[#eef1ec]/65">Your age. Green is money you put in, gold is growth. Past results are before tax, fees and inflation, and may not repeat.</p>
            </>
          ) : (
            <p className="mt-2 text-[14.5px] leading-6 text-[#eef1ec]/80">Move &ldquo;You save each month&rdquo; above zero to see it.</p>
          )}
          <Link
            to="/sip-calculator"
            state={saving > 0 ? carry(grow) : undefined}
            className="mt-5 inline-flex h-12 items-center gap-2 self-start rounded-xl bg-[#34d399] px-5 text-[14px] font-semibold text-[#052e22] transition hover:bg-[#6ee7b7]"
          >
            Open in the SIP calculator <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 lg:gap-5">
          <Answer
            to="/home-affordability-calculator"
            state={home.loan > 0 ? carry(home) : undefined}
            question="How big a home loan could you carry?"
            value={home.loan > 0 ? fmt(home.loan) : "Nothing spare for one yet"}
          >
            {home.loan > 0
              ? `${fmt(home.emi)} a month for ${home.years} years at ${home.rate}%. ${home.cashDecides ? "Set by what you save now, so it's more if you'd stop paying rent." : "That's 30% of your income, a comfortable share."}`
              : "A loan payment would have to come out of what you save each month."}
          </Answer>
          <Answer
            to="/fire-calculator"
            state={free.number > 0 ? carry(free) : undefined}
            question="When could you stop working?"
            value={free.number <= 0 ? "Add some spending" : free.age === null ? "Not on this plan" : free.age <= age ? "You could today" : `At about ${free.age}`}
            bar={free.number > 0 ? free.have / free.number : undefined}
          >
            {free.number > 0
              ? `You'd need about ${fmt(free.number)} in today's money, 25 years of what you spend. You have ${fmt(free.have)}.`
              : "This is worked out from what you spend, which is your income less what you save."}
          </Answer>
          <Answer
            to="/emergency-fund-calculator"
            state={cushion.months === null ? undefined : carry(cushion)}
            question="If your pay stopped, how long would you last?"
            value={cushion.months === null ? "Add some spending" : lasts(cushion.months)}
            bar={cushion.months === null ? undefined : cushion.months / 6}
          >
            If you could spend all of your net worth. Aim for at least 6 months in cash you can reach.
          </Answer>
        </div>
      </div>
    </section>
  );
}
