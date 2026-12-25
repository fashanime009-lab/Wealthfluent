import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { trackEvent } from "@/lib/analytics";
import { SITE_URL } from "@/components/seo/Seo";
import ShareResult from "@/components/share/ShareResult";
import CalcResultPanel from "@/components/calculators/CalcResultPanel";
import { drawStatShareCard } from "@/components/share/drawStatShareCard";
import { parseAmount, scoreCheckup } from "@/services/calculators/financialCheckup";

const PAGE = "/how-am-i-doing-financially-for-my-age";
const green = "text-[#047857] dark:text-[#34d399]";
const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/65 dark:text-[#eef1ec]/60";
const line = "border-[#111814]/10 dark:border-[#eef1ec]/10";
const card = `rounded-2xl border ${line} bg-[#ffffff] dark:bg-[#0f1714]`;

function currencySymbol(code) {
  try {
    return new Intl.NumberFormat("en", { style: "currency", currency: code }).formatToParts(0).find((p) => p.type === "currency")?.value || "";
  } catch {
    return "";
  }
}

// Steps 1–5 are the five checks, in the guide's order.
const STEPS = [
  { key: "basics", label: "About you" },
  { key: "networth", label: "Net worth", n: 1 },
  { key: "retirement", label: "Retirement savings", n: 2 },
  { key: "savings", label: "Savings rate", n: 3 },
  { key: "emergency", label: "Emergency fund", n: 4 },
  { key: "debt", label: "High-interest debt", n: 5 },
];

const VERDICT = {
  ahead: { title: "You're ahead", text: "You pass most of the checks people your age are measured on. Keep going, and check again in a year." },
  "on-track": { title: "On track, with gaps to fix", text: "The basics are in place. Fix the gaps below, starting with the first one, and you'll be ahead within a year or two." },
  plan: { title: "Time for a plan", text: "Most people start here. Work through the fixes below in order: each one makes the next one easier." },
};

const FIX = {
  debt: { title: "Clear high-interest debt", text: "Credit card and personal loan interest is often 20–40% a year. Paying it off is a guaranteed return no investment can match.", to: "/debt-payoff-planner", cta: "Plan your payoff" },
  emergency: { title: "Build a 3-month emergency fund", text: "A buffer stops one bad month from turning into new debt. Keep it somewhere safe and easy to reach.", to: "/emergency-fund-calculator", cta: "Find your target" },
  savings: { title: "Save 15% of your income", text: "Automate it on payday. If 15% feels like too much, add 1% with every pay rise.", to: "/learn/budgeting-basics", cta: "Make room in your budget" },
  retirement: { title: "Catch up on retirement savings", text: "Raising your monthly investment closes the gap faster than you'd think, because compounding does more each year.", to: "/retirement-calculator", cta: "See what you'll have" },
  networth: { title: "Get your net worth rising", text: "Add up what you own minus what you owe. Aim for that number to be higher every year.", to: "/networth-calculator", cta: "Work out your net worth" },
};

function Choice({ name, value, onChange, options }) {
  return (
    <div role="radiogroup" className="grid gap-2">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            name={name}
            onClick={() => onChange(o.value)}
            className={`flex min-h-[52px] items-center justify-between rounded-xl border px-4 py-3 text-left text-[15px] transition ${
              on
                ? "border-[#047857] bg-[#047857]/[0.08] font-semibold text-[#111814] dark:border-[#34d399] dark:bg-[#34d399]/10 dark:text-[#eef1ec]"
                : `${line} bg-[#f6f7f3] ${ink} hover:-translate-y-px hover:border-[#047857]/40 dark:bg-[#0b1210] dark:hover:border-[#34d399]/40`
            }`}
          >
            {o.label}
            <span
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                on ? "border-[#047857] bg-[#047857] text-white dark:border-[#34d399] dark:bg-[#34d399] dark:text-[#052e22]" : "border-[#111814]/25 dark:border-[#eef1ec]/25"
              }`}
              aria-hidden="true"
            >
              {on && <Check size={13} strokeWidth={3} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Amount({ id, label, hint, symbol, value, onChange, placeholder, suffix, autoFocus }) {
  return (
    <div>
      <label htmlFor={id} className={`text-[13.5px] font-medium ${ink}`}>
        {label}
      </label>
      <div className="mt-2 flex items-center rounded-xl border border-[#111814]/10 bg-[#f6f7f3] ring-[#047857]/40 transition focus-within:border-transparent focus-within:ring-2 dark:border-[#eef1ec]/10 dark:bg-[#0b1210] dark:ring-[#34d399]/40">
        {symbol && (
          <span className="pl-3.5 font-mono-tech text-[16px] text-[#111814]/50 dark:text-[#eef1ec]/45" aria-hidden="true">
            {symbol}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`h-[52px] w-full bg-transparent px-2.5 font-mono-tech text-[17px] font-semibold tabular-nums outline-none placeholder:font-normal placeholder:text-[#111814]/30 dark:placeholder:text-[#eef1ec]/30 ${ink}`}
        />
        {suffix && <span className={`pr-3.5 text-[13px] ${muted}`}>{suffix}</span>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className={`mt-1.5 text-[12.5px] leading-5 ${muted}`}>
          {hint}
        </p>
      )}
    </div>
  );
}

/**
 * The interactive 5-point financial check: one question per screen, then a
 * score out of 5, a pass/fix line per check and what to fix first. Lives
 * at the top of /how-am-i-doing-financially-for-my-age (the Google Ads
 * landing page). Nothing typed leaves the browser; analytics only gets the
 * score.
 */
export default function FinancialCheckup() {
  const id = useId();
  const { settings } = useSettings();
  const currency = settings.currency;
  const symbol = currencySymbol(currency);
  const india = currency === "INR";
  const fmt = (v) => formatCurrency(Math.round(v), currency);

  const [step, setStep] = useState(0);
  const boxRef = useRef(null);
  const moved = useRef(false);
  // Each step has a different height: bring the top of the check back into
  // view (below the 72px sticky header) so the new question isn't off-screen.
  useEffect(() => {
    if (!moved.current) return;
    const el = boxRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top < 80 || top > window.innerHeight * 0.5) window.scrollTo({ top: window.scrollY + top - 88, behavior: "smooth" });
  }, [step]);
  const [raw, setRaw] = useState({ age: "", income: "", retirement: "", saving: "", expenses: "", emergency: "" });
  const [networth, setNetworth] = useState(null);
  const [debt, setDebt] = useState(null);
  const set = (k) => (v) => setRaw((r) => ({ ...r, [k]: v }));

  const num = {
    age: Number(raw.age),
    income: parseAmount(raw.income),
    retirement: parseAmount(raw.retirement),
    saving: parseAmount(raw.saving),
    expenses: parseAmount(raw.expenses),
    emergency: parseAmount(raw.emergency),
  };
  const ok = (v) => v !== null && Number.isFinite(v) && v >= 0;
  const ageOk = /^\d{1,3}$/.test(raw.age.trim()) && num.age >= 18 && num.age <= 100;

  const valid = [
    ageOk && ok(num.income) && num.income > 0,
    networth !== null,
    ok(num.retirement),
    ok(num.saving),
    ok(num.expenses) && ok(num.emergency),
    debt !== null,
  ];
  const problem = [
    raw.age.trim() && !ageOk ? "Enter an age between 18 and 100." : raw.income.trim() && !(ok(num.income) && num.income > 0) ? "Enter your monthly take-home pay as a number." : null,
    null,
    raw.retirement.trim() && !ok(num.retirement) ? "Enter an amount, or 0 if you haven't started." : null,
    raw.saving.trim() && !ok(num.saving) ? "Enter an amount, or 0." : null,
    (raw.expenses.trim() && !ok(num.expenses)) || (raw.emergency.trim() && !ok(num.emergency)) ? "Enter both amounts as numbers (0 is fine)." : null,
    null,
  ];

  const done = step === STEPS.length;
  const result = done ? scoreCheckup({ ...num, networth, debt }) : null;

  const next = () => {
    if (!valid[step]) return;
    if (step === 0) trackEvent("checkup_start", { currency });
    if (step === STEPS.length - 1) {
      const r = scoreCheckup({ ...num, networth, debt });
      trackEvent("checkup_complete", { score: r.score, currency });
    }
    moved.current = true;
    setStep((s) => s + 1);
  };
  const back = () => {
    moved.current = true;
    setStep((s) => Math.max(0, s - 1));
  };
  // Tapping an answer on a one-choice question moves on by itself.
  const choose = (setter) => (value) => {
    setter(value);
    moved.current = true;
    setTimeout(() => setStep((s) => s + 1), 220);
  };
  const chooseDebt = (value) => {
    setDebt(value);
    const r = scoreCheckup({ ...num, networth, debt: value });
    trackEvent("checkup_complete", { score: r.score, currency });
    moved.current = true;
    setTimeout(() => setStep(STEPS.length), 220);
  };
  const restart = () => {
    moved.current = true;
    setStep(0);
    setRaw({ age: "", income: "", retirement: "", saving: "", expenses: "", emergency: "" });
    setNetworth(null);
    setDebt(null);
  };
  const onKey = (e) => {
    if (e.key === "Enter" && e.target.tagName === "INPUT") {
      e.preventDefault();
      next();
    }
  };

  const current = STEPS[step];

  return (
    <section
      ref={boxRef}
      aria-label="5-point financial check"
      className={`${card} scroll-mt-24 shadow-[0_24px_48px_-30px_rgba(20,40,30,0.35)]`}
      onKeyDown={onKey}
    >
      {/* Header: what this is, and where you are in it */}
      <div className="px-5 pb-2 pt-5 sm:px-7 sm:pt-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <img src="/3d/nav-icon-scale.webp" alt="" aria-hidden="true" width="40" height="40" className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
            <span className="whitespace-nowrap rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold text-[#047857] dark:bg-[#34d399]/10 dark:text-[#34d399]">
              5-point money check
            </span>
          </div>
          <p className={`shrink-0 whitespace-nowrap font-mono-tech text-[12px] tabular-nums ${muted}`}>
            {done ? "Your result" : current.n ? `Check ${current.n} of 5` : "2 minutes"}
          </p>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-1.5" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span
              key={s.key}
              className={`h-1.5 rounded-full transition-colors duration-300 ${
                done || i < step ? "bg-[#047857] dark:bg-[#34d399]" : i === step ? "bg-[#047857]/45 dark:bg-[#34d399]/45" : "bg-[#111814]/10 dark:bg-[#eef1ec]/12"
              }`}
            />
          ))}
        </div>
      </div>

      {!done && (
        <div className="px-5 pb-6 pt-4 sm:px-7 sm:pb-7">
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className={`font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em] ${ink}`}>Let&apos;s see where you stand</h2>
                <p className={`mt-1.5 text-[14px] leading-6 ${muted}`}>
                  Net worth, retirement savings, savings rate, emergency fund and debt. Nothing you type leaves your browser.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
                <Amount id={`${id}-age`} label="Your age" value={raw.age} onChange={set("age")} placeholder="32" suffix="yrs" />
                <Amount
                  id={`${id}-income`}
                  label="Monthly take-home pay"
                  symbol={symbol}
                  value={raw.income}
                  onChange={set("income")}
                  placeholder={india ? "e.g. 75,000" : "e.g. 4,500"}
                  hint="What reaches your bank account each month, after tax."
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <fieldset className="space-y-4">
              <legend className={`font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em] ${ink}`}>Is your net worth higher than a year ago?</legend>
              <p className={`-mt-1 text-[14px] leading-6 ${muted}`}>Net worth is everything you own minus everything you owe. A rough sense is enough.</p>
              <Choice
                name={`${id}-nw`}
                value={networth}
                onChange={choose(setNetworth)}
                options={[
                  { value: "up", label: "Yes, it's grown" },
                  { value: "same", label: "About the same" },
                  { value: "down", label: "No, it's gone down" },
                  { value: "unsure", label: "Not sure" },
                ]}
              />
            </fieldset>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className={`font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em] ${ink}`}>How much have you saved for retirement?</h2>
              <Amount
                id={`${id}-ret`}
                label="Retirement savings so far"
                symbol={symbol}
                value={raw.retirement}
                onChange={set("retirement")}
                placeholder="0"
                autoFocus
                hint={
                  india
                    ? "Add up EPF, PPF, NPS and any investments you've set aside for retirement. Amounts like 6 lakh or 1.2 crore work."
                    : "Add up workplace pensions, retirement accounts (401(k), IRA, ISA, RRSP, super) and investments set aside for retirement."
                }
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className={`font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em] ${ink}`}>How much do you save or invest each month?</h2>
              <Amount
                id={`${id}-save`}
                label="Saved or invested per month"
                symbol={symbol}
                value={raw.saving}
                onChange={set("saving")}
                placeholder="0"
                autoFocus
                hint={india ? "SIPs, RDs, voluntary PF and anything else you put away. Leave out loan EMIs." : "Everything you put away: investments, extra pension contributions, savings transfers."}
              />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className={`font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em] ${ink}`}>Could you cover three months without income?</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Amount
                  id={`${id}-exp`}
                  label="Essential expenses per month"
                  symbol={symbol}
                  value={raw.expenses}
                  onChange={set("expenses")}
                  placeholder="0"
                  autoFocus
                  hint={india ? "Rent or EMI, groceries, bills, insurance, school fees." : "Rent or mortgage, food, bills, insurance, loan payments."}
                />
                <Amount
                  id={`${id}-emf`}
                  label="Cash set aside for emergencies"
                  symbol={symbol}
                  value={raw.emergency}
                  onChange={set("emergency")}
                  placeholder="0"
                  hint={india ? "Savings account, FDs or liquid funds you can reach in days." : "Savings or money you could reach within a few days."}
                />
              </div>
            </div>
          )}

          {step === 5 && (
            <fieldset className="space-y-4">
              <legend className={`font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em] ${ink}`}>Do you have any high-interest debt?</legend>
              <p className={`-mt-1 text-[14px] leading-6 ${muted}`}>
                A credit card balance you don&apos;t clear each month, or a personal loan above about 15% a year. A home loan doesn&apos;t count.
              </p>
              <Choice
                name={`${id}-debt`}
                value={debt}
                onChange={chooseDebt}
                options={[
                  { value: "no", label: "No" },
                  { value: "yes", label: "Yes" },
                ]}
              />
            </fieldset>
          )}

          <p aria-live="polite" className="mt-3 min-h-5 text-[13px] text-[#b42318] dark:text-[#fda29b]">
            {problem[step]}
          </p>

          <div className="mt-3 flex items-center justify-between gap-3">
            {step > 0 ? (
              <button type="button" onClick={back} className={`inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold ${muted} hover:bg-[#111814]/5 dark:hover:bg-[#eef1ec]/5 hover:text-[#111814] dark:hover:text-[#eef1ec]`}>
                <ArrowLeft size={16} /> Back
              </button>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={next}
              disabled={!valid[step]}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#047857] px-6 text-[15px] font-bold text-white shadow-[0_12px_24px_-12px_rgba(4,120,87,0.8)] transition hover:-translate-y-px hover:bg-[#065f46] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] dark:bg-[#34d399] dark:text-[#052e22] dark:hover:bg-[#6ee7b7]"
            >
              {step === 0 ? "Start the check" : step === STEPS.length - 1 ? "See my score" : "Next"} <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}

      {done && result && (
        <Result result={result} age={num.age} fmt={fmt} restart={restart} currency={currency} />
      )}
    </section>
  );
}

function Result({ result, age, fmt, restart, currency }) {
  const { score, verdict, checks, fixFirst } = result;
  const v = VERDICT[verdict];
  const c = checks;

  const rows = [
    {
      key: "networth",
      title: "Net worth rising",
      detail:
        c.networth.answer === "up"
          ? "Higher than a year ago."
          : c.networth.answer === "same"
            ? "Flat over the past year."
            : c.networth.answer === "down"
              ? "Lower than a year ago."
              : "You're not sure yet.",
    },
    {
      key: "retirement",
      title: "Retirement savings on pace",
      detail:
        c.retirement.target === 0
          ? "No target before 25. Starting early is the win."
          : `${c.retirement.have.toFixed(1)}× your yearly take-home saved. Target at ${age}: ${c.retirement.target.toFixed(1)}×.${
              c.retirement.pass ? "" : ` About ${fmt(c.retirement.gap)} to go.`
            }`,
    },
    {
      key: "savings",
      title: "Saving 15% or more",
      detail: `You save ${(c.savings.pass ? Math.round : Math.floor)(c.savings.rate * 100)}% of your take-home pay.${c.savings.pass ? "" : ` ${fmt(c.savings.gap)} more a month gets you to 15%.`}`,
    },
    {
      key: "emergency",
      title: "3-month emergency fund",
      detail: Number.isFinite(c.emergency.months)
        ? `${c.emergency.months.toFixed(1)} months of essentials covered.${c.emergency.pass ? "" : ` ${fmt(c.emergency.gap)} more reaches 3 months.`}`
        : "Covered.",
    },
    { key: "debt", title: "No high-interest debt", detail: c.debt.pass ? "Nothing expensive to pay off." : "You're carrying expensive debt." },
  ];

  const fix = fixFirst && FIX[fixFirst];

  return (
    <div className="space-y-5 px-4 pb-6 pt-4 sm:px-7 sm:pb-7">
      <div className="[&>div+div]:rounded-xl">
      <CalcResultPanel size="lg" label="Your money check score" value={`${score}/5`}>
        <p className="font-display mt-4 text-[22px] font-extrabold tracking-[-0.01em] text-[#eef1ec]">{v.title}</p>
        <p className="mt-1 max-w-[52ch] text-[14.5px] leading-6 text-[#eef1ec]/75">{v.text}</p>
        <div className="mt-5 flex gap-1.5" aria-hidden="true">
          {rows.map((r) => (
            <span key={r.key} className={`h-2 flex-1 rounded-full ${c[r.key].pass ? "bg-[#34d399]" : "bg-[#f2c14e]/80"}`} />
          ))}
        </div>
      </CalcResultPanel>
      </div>

      <ol className={`divide-y overflow-hidden ${card} divide-[#111814]/8 dark:divide-[#eef1ec]/8`}>
        {rows.map((r, i) => {
          const pass = c[r.key].pass;
          return (
            <li key={r.key} className="flex gap-3.5 px-4 py-4 sm:px-5">
              <span
                className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-bold ${
                  pass ? "bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#052e22]" : "bg-[#f2c14e]/25 text-[#92400e] dark:bg-[#f2c14e]/15 dark:text-[#f2c14e]"
                }`}
                aria-hidden="true"
              >
                {pass ? <Check size={15} strokeWidth={3} /> : "!"}
              </span>
              <div className="min-w-0">
                <p className={`text-[15px] font-semibold ${ink}`}>
                  <span className="sr-only">{pass ? "Pass: " : "To fix: "}</span>
                  {i + 1}. {r.title}
                </p>
                <p className={`mt-0.5 text-[13.5px] leading-6 ${muted}`}>{r.detail}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {fix ? (
        <div className={`${card} p-5 sm:p-6`}>
          <p className="text-[12.5px] font-semibold uppercase tracking-wide text-[#111814]/50 dark:text-[#eef1ec]/45">Fix this first</p>
          <p className={`font-display mt-1.5 text-[22px] font-extrabold tracking-[-0.01em] ${ink}`}>{fix.title}</p>
          <p className={`mt-1 text-[14px] leading-6 ${muted}`}>{fix.text}</p>
          <Link
            to={fix.to}
            className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-[#047857] px-5 text-[14px] font-bold text-white shadow-[0_12px_24px_-12px_rgba(4,120,87,0.8)] transition hover:-translate-y-px hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#052e22] dark:hover:bg-[#6ee7b7]"
          >
            {fix.cta} <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <div className={`${card} p-5 sm:p-6`}>
          <p className="text-[12.5px] font-semibold uppercase tracking-wide text-[#111814]/50 dark:text-[#eef1ec]/45">Your next step</p>
          <p className={`mt-1.5 text-[14px] leading-6 ${muted}`}>
            All five checks passed. See how your wealth ranks with the{" "}
            <Link to="/net-worth-percentile" className={`font-semibold ${green} hover:underline`}>
              Net Worth Percentile calculator
            </Link>
            .
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl [&>div]:rounded-2xl [&>div]:dark:bg-[#0f1714] [&_a]:rounded-full [&_button]:rounded-full">
        <ShareResult
          title="Share your score"
          privacyNote="The card and link share only your score out of 5, never your numbers."
          shareUrl={`${SITE_URL}${PAGE}`}
          shareText={`I scored ${score}/5 on the financial check for my age. How do you do?`}
          drawCard={(ctx, size) =>
            drawStatShareCard(ctx, size, {
              eyebrow: "My money check",
              big: `${score}/5`,
              bigSub: v.title,
              line: "Net worth, retirement savings, savings rate, emergency fund and debt, scored against the benchmarks for my age.",
              source: "Benchmarks: Fidelity retirement guidelines, 15% savings rate, 3-month emergency fund.",
              cta: "How do you do? Free, 2 minutes",
            })
          }
          fileName="finaiw-money-check.png"
          analyticsContext={`money_check_${currency.toLowerCase()}`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button type="button" onClick={restart} className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold ${muted} hover:bg-[#111814]/5 hover:text-[#111814] dark:hover:bg-[#eef1ec]/5 dark:hover:text-[#eef1ec]`}>
          <RotateCcw size={15} /> Start again
        </button>
        <Link to="/wealth-age-calculator" className={`text-[14px] font-semibold ${green} hover:underline`}>
          Next: find your financial age →
        </Link>
      </div>
    </div>
  );
}
