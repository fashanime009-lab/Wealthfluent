import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, X } from "lucide-react";
import VerdictSlider from "@/components/verdict/VerdictSlider";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { CHECK_EXAMPLE, checkLoan } from "@/data/aboutCheck";

const OFFS = [
  { off: 0, label: "Our answer" },
  { off: -0.01, label: "1% less" },
  { off: 0.01, label: "1% more" },
];

// What went wrong when the payment tested isn't the right one.
function mismatch({ paid, left, rows, n }, exact) {
  if (left > 0) return `Paying ${exact(paid)} leaves ${exact(left)} still owed.`;
  const cleared = rows.find((row) => row.left <= 0).month;
  return cleared < n
    ? `Paying ${exact(paid)} clears the loan after ${cleared} payments, not ${n}.`
    : `Paying ${exact(paid)} makes the last payment ${exact(-left)} too big.`;
}

const trim = (n, places) => String(Number(n.toFixed(places)));

function Step({ n, title, children }) {
  return (
    <div className={`p-5 sm:p-6 ${card}`}>
      <p className={`text-[13px] font-semibold ${green}`}>Way {n}</p>
      <h3 className={`font-display mt-1 text-[19px] font-bold tracking-[-0.01em] ${ink}`}>{title}</h3>
      {children}
    </div>
  );
}

/** What's still owed after each month, as an area that should end on zero. */
function OwedChart({ loan, rows, ok }) {
  const W = 600;
  const H = 150;
  const top = Math.max(loan, rows[rows.length - 1].left);
  const y = (v) => 6 + ((top - Math.max(0, v)) / top) * (H - 12); // a cleared loan stays at zero
  const points = [{ month: 0, left: loan }, ...rows].map((p) => `${((p.month / rows.length) * W).toFixed(1)},${y(p.left).toFixed(1)}`);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-4 h-[130px] w-full" aria-hidden="true">
      <polygon points={`0,${y(0)} ${points.join(" ")} ${W},${y(0)}`} className={ok ? "fill-[#047857]/15 dark:fill-[#34d399]/20" : "fill-[#f2c14e]/30"} />
      <polyline points={points.join(" ")} fill="none" strokeWidth="2.5" vectorEffect="non-scaling-stroke" className={ok ? "stroke-[#047857] dark:stroke-[#34d399]" : "stroke-[#c98a12] dark:stroke-[#f2c14e]"} />
      <line x1="0" x2={W} y1={y(0)} y2={y(0)} strokeWidth="1" vectorEffect="non-scaling-stroke" className="stroke-[#111814]/35 dark:stroke-[#eef1ec]/35" />
    </svg>
  );
}

// Works one loan out in separate ways, so the reader can see they agree
// without taking our word for it.
export default function CheckASum({ scale, fmt, exact }) {
  const [loan, setLoan] = useState(null); // null: the example, in the visitor's currency
  const [rate, setRate] = useState(CHECK_EXAMPLE.rate);
  const [years, setYears] = useState(CHECK_EXAMPLE.years);
  const [off, setOff] = useState(0);
  const [copied, setCopied] = useState(false);

  const amount = loan ?? scale(CHECK_EXAMPLE.loan);
  const result = checkLoan({ loan: amount, rate, years }, off);
  const { r, n, payment, left, rows } = result;
  const ok = Math.abs(left) < 0.005;
  const sheet = `=PMT(${rate}%/12, ${n}, -${amount})`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sheet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard access: the formula is on screen to select by hand.
    }
  };

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-2">
      <div className={`p-5 sm:p-6 lg:col-span-2 ${card}`}>
        <div className="grid gap-6 sm:grid-cols-3">
          <VerdictSlider label="Loan" value={amount} onChange={setLoan} min={scale(100000)} max={scale(10000000)} step={scale(100000)} format={fmt} />
          <VerdictSlider label="Interest a year" value={rate} onChange={setRate} min={1} max={24} step={0.5} suffix="%" />
          <VerdictSlider label="Years to repay" value={years} onChange={setYears} min={1} max={30} suffix={years === 1 ? " year" : " years"} />
        </div>
      </div>

      <Step n={1} title="Use the formula">
        <p className={`mt-1 text-[14px] leading-6 ${muted}`}>The standard loan formula, with your numbers put in.</p>
        <div className={`mt-4 overflow-x-auto p-4 font-mono-tech text-[13.5px] leading-7 tabular-nums ${panel} ${ink}`}>
          <p>P = {fmt(amount)}, the loan</p>
          <p>
            r = {rate}% ÷ 12 = {trim(r, 6)}, a month
          </p>
          <p>
            n = {years} × 12 = {n} payments
          </p>
          <p className="mt-2 border-t border-current/15 pt-2">
            P × r × (1 + r)<sup>n</sup> ÷ ((1 + r)<sup>n</sup> − 1)
          </p>
        </div>
        <p className={`mt-4 text-[14px] ${muted}`}>Monthly payment</p>
        <p className={`font-display text-[32px] font-extrabold leading-tight tracking-[-0.02em] tabular-nums ${green}`}>{exact(payment)}</p>
      </Step>

      <Step n={2} title="Forget the formula. Pay it off.">
        <p className={`mt-1 text-[14px] leading-6 ${muted}`}>
          Each month, add the interest and take off the payment. If the payment is right, nothing is left at the end.
        </p>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Payment to test">
          {OFFS.map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={off === o.off}
              onClick={() => setOff(o.off)}
              className={`h-10 rounded-full px-4 text-[13.5px] font-semibold transition ${
                off === o.off
                  ? "bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#052e22]"
                  : `border border-[#111814]/15 hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <OwedChart loan={amount} rows={rows} ok={ok} />
        <div className={`mt-1 flex justify-between text-[12px] ${muted}`}>
          <span>{fmt(amount)} owed</span>
          <span>after {n} payments</span>
        </div>
        <p className={`mt-4 flex items-start gap-2 text-[15px] font-semibold leading-6 ${ink}`} aria-live="polite">
          <span className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full ${ok ? "bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#052e22]" : "bg-[#f2c14e] text-[#3d2a00]"}`}>
            {ok ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : <X size={13} strokeWidth={3} aria-hidden="true" />}
          </span>
          {ok
            ? `${exact(0)} left. The two ways agree.`
            : `${mismatch(result, exact)} That isn't the right payment.`}
        </p>
      </Step>

      <div className={`p-5 sm:p-6 lg:col-span-2 ${card}`}>
        <p className={`text-[13px] font-semibold ${green}`}>Way 3</p>
        <h3 className={`font-display mt-1 text-[19px] font-bold tracking-[-0.01em] ${ink}`}>Leave us out of it</h3>
        <p className={`mt-1 text-[14px] leading-6 ${muted}`}>
          Paste this into Google Sheets or Excel. You should get {exact(payment)}.
        </p>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <code className={`min-w-0 overflow-x-auto whitespace-nowrap px-4 py-3 font-mono-tech text-[14px] ${panel} ${ink}`}>{sheet}</code>
          <button
            type="button"
            onClick={copy}
            className={`inline-flex h-11 flex-none items-center justify-center gap-2 rounded-full border border-[#111814]/15 px-5 text-[14px] font-semibold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
          >
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <p className={`mt-4 text-[13.5px] leading-6 ${muted}`}>
          The{" "}
          <Link to="/emi-calculator" className={`font-semibold underline decoration-current/30 underline-offset-4 ${green}`}>
            EMI calculator
          </Link>{" "}
          uses the same formula and rounds the payment to a whole number.
        </p>
      </div>
    </div>
  );
}
