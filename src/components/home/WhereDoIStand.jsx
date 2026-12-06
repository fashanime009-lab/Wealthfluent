import { useId, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { useSettings } from "@/context/SettingsContext";
import { currencies } from "@/data/currencies";
import { defaultFor } from "@/data/calculatorDefaults";
import { formatCurrency } from "@/utils/currency";
import { useDefaultableObjectCustom } from "@/hooks/useDefaultableField";
import { trackEvent } from "@/lib/analytics";
import {
  calculateWhereDoIStand,
  CUSHION_MONTHS_GOAL,
  SAVINGS_RATE_GOAL,
} from "@/services/calculators/whereDoIStand";

// The home page's main tool: one set of numbers in, every "where do I
// stand?" answer out — global net worth rank, global income rank, financial
// age, and three checks for your age. Search Console showed these
// comparison tools are what people actually click FINAIW for, so they're
// combined here instead of being five separate pages to find. The maths
// lives in services/calculators/whereDoIStand.js and reuses each tool's own
// service, so the answers match the deeper pages linked underneath.

const MAX_AMOUNT = 1e12;

function NumberField({ label, value, onChange, prefix, suffix, min = 0, max = MAX_AMOUNT }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-[12.5px] font-medium text-[#eef1ec]/60">
        {label}
      </label>
      <div className="mt-1.5 flex items-baseline gap-1.5 border-b border-[#eef1ec]/25 pb-1.5 focus-within:border-[#34d399]">
        {prefix && <span className="font-mono-tech text-[17px] text-[#eef1ec]/55">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || 0)))}
          className="font-mono-tech w-full min-w-0 bg-transparent text-[17px] tabular-nums text-[#eef1ec] outline-none sm:text-[19px]"
        />
        {suffix && <span className="text-[13px] text-[#eef1ec]/55">{suffix}</span>}
      </div>
    </div>
  );
}

function RankCard({ label, lead, big, sub }) {
  return (
    <div className="rounded-md border border-[#eef1ec]/10 bg-[#eef1ec]/[0.04] p-4">
      <p className="text-[12.5px] font-medium text-[#eef1ec]/60">{label}</p>
      <p className="mt-1 leading-tight">
        {lead && <span className="mr-1.5 text-[13px] text-[#eef1ec]/70">{lead}</span>}
        <span className="font-mono-tech text-[26px] font-medium tabular-nums text-[#34d399] sm:text-[30px]">{big}</span>
      </p>
      <p className="mt-1 text-[12.5px] leading-5 text-[#eef1ec]/70">{sub}</p>
    </div>
  );
}

// Whole numbers read easier ("richer than 14%"), but near the very top the
// decimal is the interesting part ("99.4%"), so keep it there.
const pct = (p) => (p >= 99 ? `${p}%` : `${Math.round(p)}%`);
const topNote = (rank) => (rank.topPercent <= 50 ? ` That's the top ${rank.topPercent}%.` : "");

const plainNumber = (v, digits = 1) => (Math.round(v * 10 ** digits) / 10 ** digits).toLocaleString("en-US");

export default function WhereDoIStand() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const symbol = currencies.find((c) => c.code === currency)?.symbol ?? "$";
  const money = (v) => formatCurrency(v, currency, true);

  const [form, setForm] = useDefaultableObjectCustom((curr) => ({
    age: defaultFor("wealthAge", "age", curr),
    monthlyIncome: defaultFor("wealthAge", "monthlyIncome", curr),
    monthlySavings: defaultFor("wealthAge", "monthlySavings", curr),
    investments: defaultFor("wealthAge", "investments", curr),
    debt: defaultFor("wealthAge", "debt", curr),
  }));

  // One analytics event the first time someone changes a number, so we can
  // see whether visitors actually use the tool (only sent with consent).
  const tracked = useRef(false);
  const update = (field) => (value) => {
    if (!tracked.current) {
      tracked.current = true;
      trackEvent("where_do_i_stand_used", { field });
    }
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const r = useMemo(() => calculateWhereDoIStand({ ...form, currencyCode: currency }), [form, currency]);

  const wealth =
    r.wealthRank.percentile !== null
      ? {
          lead: "Richer than",
          big: pct(r.wealthRank.percentile),
          sub: `of adults in the world.${topNote(r.wealthRank)}`,
        }
      : {
          big: "—",
          sub: "Your debts are bigger than your savings, so paying them down comes first.",
        };

  const income =
    r.incomeRank.percentile !== null
      ? {
          lead: "Earns more than",
          big: pct(r.incomeRank.percentile),
          sub: `of adults in the world.${topNote(r.incomeRank)}`,
        }
      : { big: "—", sub: "Enter your monthly income to see this." };

  const ahead = r.yearsAhead;
  const ageSub =
    ahead > 0
      ? `${ahead} ${ahead === 1 ? "year" : "years"} younger than your real age: you're ahead.`
      : ahead < 0
        ? `${-ahead} ${ahead === -1 ? "year" : "years"} older than your real age: room to catch up.`
        : "The same as your real age: right on track.";

  const checkText = (c) => {
    if (c.key === "savingsRate") {
      return { title: `You save ${Math.round(c.value)}% of your income`, goal: `Goal: ${SAVINGS_RATE_GOAL}% or more` };
    }
    if (c.key === "cushion") {
      return {
        title: `Your savings would cover ${c.value >= 24 ? `${plainNumber(c.value / 12)} years` : `${plainNumber(c.value)} months`} of spending`,
        goal: `Goal: ${CUSHION_MONTHS_GOAL}–6 months`,
      };
    }
    return {
      title: `Your net worth is ${plainNumber(c.value)}× your yearly income`,
      goal: `Rule of thumb at ${form.age}: ${plainNumber(c.goal)}×`,
    };
  };

  return (
    <div className="rounded-lg bg-[#0e1512] p-5 dark:border dark:border-[#eef1ec]/12 sm:p-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
        {/* Inputs */}
        <div>
          <p className="text-[13px] font-medium text-[#eef1ec]/55">Your numbers, in any currency. They stay on your device.</p>
          <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-5">
            <NumberField label="Age" value={form.age} onChange={update("age")} suffix="yrs" min={16} max={100} />
            <NumberField
              label="Monthly income"
              value={form.monthlyIncome}
              onChange={update("monthlyIncome")}
              prefix={symbol}
            />
            <NumberField
              label="You save each month"
              value={form.monthlySavings}
              onChange={update("monthlySavings")}
              prefix={symbol}
            />
            <NumberField
              label="Savings & investments"
              value={form.investments}
              onChange={update("investments")}
              prefix={symbol}
            />
            <NumberField label="Debts (all loans)" value={form.debt} onChange={update("debt")} prefix={symbol} />
            <div className="self-end pb-1.5">
              <p className="text-[12.5px] text-[#eef1ec]/55">Net worth</p>
              <p className="font-mono-tech mt-1 text-[17px] tabular-nums text-[#eef1ec] sm:text-[19px]">
                {money(r.netWorth)}
              </p>
            </div>
          </div>
        </div>

        {/* Results */}
        <div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <RankCard label="Net worth rank" lead={wealth.lead} big={wealth.big} sub={wealth.sub} />
            <RankCard label="Income rank" lead={income.lead} big={income.big} sub={income.sub} />
            <RankCard label="Financial age" big={r.wealthAge} sub={ageSub} />
          </div>

          {r.checks.length > 0 ? (
            <div className="mt-5">
              <p className="text-[13px] font-semibold text-[#eef1ec]">
                {r.checksPassed} of {r.checks.length} checks for your age passed
              </p>
              <ul className="mt-3 space-y-2.5">
                {r.checks.map((c) => {
                  const t = checkText(c);
                  return (
                    <li key={c.key} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                          c.pass ? "bg-[#34d399] text-[#052e22]" : "bg-amber-400 text-[#3b2600]"
                        }`}
                      >
                        {c.pass ? "✓" : "!"}
                      </span>
                      <p className="text-[13.5px] leading-5 text-[#eef1ec]/85">
                        <span className="sr-only">{c.pass ? "Passed: " : "Needs work: "}</span>
                        {t.title}. <span className="text-[#eef1ec]/55">{t.goal}.</span>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <p className="mt-5 text-[13px] text-[#eef1ec]/60">Enter your monthly income to see the checks for your age.</p>
          )}

          <p className="mt-6 text-[13px] leading-6 text-[#eef1ec]/60">
            Go deeper:{" "}
            {[
              ["/net-worth-percentile", "net worth rank"],
              ["/income-percentile", "income rank"],
              ["/wealth-age-calculator", "financial age"],
              ["/how-am-i-doing-financially-for-my-age", "the full 5-point check"],
            ].map(([to, label], i, all) => (
              <span key={to}>
                <Link
                  to={to}
                  className="font-semibold text-[#eef1ec] underline decoration-[#eef1ec]/30 underline-offset-4 hover:decoration-[#eef1ec]/70"
                >
                  {label}
                </Link>
                {i < all.length - 1 ? " · " : ""}
              </span>
            ))}
          </p>
        </div>
      </div>

      <p className="mt-6 border-t border-[#eef1ec]/10 pt-4 text-[11.5px] leading-5 text-[#eef1ec]/45">
        World ranks are estimates from the UBS Global Wealth Report and IMF data, using fixed exchange rates. The checks
        are common rules of thumb, not financial advice.
      </p>
    </div>
  );
}
