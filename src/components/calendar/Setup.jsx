import { useState } from "react";
import { Check } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { field, ink, muted, panel } from "@/components/plan/styles";
import { WhenPick } from "./EntryForm";
import { oftenName } from "./kinds";

// The bills most people have, with how often they usually come.
const COMMON = [
  ["Rent or home loan", "out", 1],
  ["Bills and phone", "out", 1],
  ["Credit card bill", "out", 1],
  ["Loan payment", "out", 1],
  ["Groceries and daily spending", "out", 1],
  ["Investments", "save", 1],
  ["School fees", "out", 3],
  ["Insurance", "out", 12],
  ["Holiday", "out", 12],
  ["Festival spending", "out", 12],
];
const big = "h-12 rounded-full bg-[#047857] px-7 text-[15px] font-bold text-white transition enabled:hover:bg-[#065f46] disabled:opacity-40";
const back = `h-12 text-[14px] font-semibold ${muted}`;

/** Three short questions that make someone's first calendar. */
export default function Setup({ start, now, today, symbol, fromBudget, onDone }) {
  const [step, setStep] = useState(0);
  const [pay, setPay] = useState(() => start.find((e) => e.kind === "in") ?? { id: "s_pay", name: "Salary", kind: "in", amount: 0, every: 1, month: now, day: 0, budgetId: null });
  const [bills, setBills] = useState(() => start.filter((e) => e.kind !== "in"));
  const [balance, setBalance] = useState(null);
  const has = (name) => bills.some((b) => b.name === name);
  const toggle = ([name, kind, every]) => setBills((list) => (has(name) ? list.filter((b) => b.name !== name) : [...list, { id: `s_${name}`, name, kind, amount: 0, every, month: every === 1 ? now : null, day: 0, budgetId: null }]));
  const change = (id, patch) => setBills((list) => list.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const finish = (withBalance) => onDone([...(pay.amount > 0 ? [pay] : []), ...bills.filter((b) => b.amount > 0)], withBalance && balance !== null ? { amount: balance, on: today } : null);

  return (
    <div className="mt-4">
      <div className="flex gap-1.5" role="img" aria-label={`Step ${step + 1} of 3`}>
        {[0, 1, 2].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-[#047857] dark:bg-[#34d399]" : "bg-[#111814]/10 dark:bg-[#eef1ec]/12"}`} />)}
      </div>

      {step === 0 && (
        <div className="mt-6 space-y-4">
          <h3 className={`font-display text-[20px] font-bold ${ink}`}>When does your pay arrive?</h3>
          <NumberBox label="Take-home pay, each month" prefix={symbol} value={pay.amount} onChange={(amount) => setPay({ ...pay, amount })} />
          <div>
            <p className={`mb-1.5 text-[13px] font-semibold ${ink}`}>It arrives on</p>
            <WhenPick entry={pay} now={now} name="Pay" onChange={(patch) => setPay({ ...pay, ...patch })} />
          </div>
          <p className={`text-[13px] leading-5 ${muted}`}>Income changes every month? Use a low month, and add the extra on the day it comes.</p>
          <button type="button" className={big} onClick={() => setStep(1)}>Next</button>
        </div>
      )}

      {step === 1 && (
        <div className="mt-6">
          <h3 className={`font-display text-[20px] font-bold ${ink}`}>{fromBudget ? "When is each one due?" : "What goes out?"}</h3>
          <p className={`mt-1 text-[14px] leading-6 ${muted}`}>{fromBudget ? "These came from your budget. Add the dates you know." : "Tap what you pay. You can add anything else on the calendar later."}</p>
          {!fromBudget && (
            <div className="mt-4 flex flex-wrap gap-2">
              {COMMON.map((c) => (
                <button key={c[0]} type="button" aria-pressed={has(c[0])} onClick={() => toggle(c)} className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-semibold transition ${has(c[0]) ? "border-[#047857] bg-[#047857] text-white" : `border-[#111814]/15 hover:border-[#047857] dark:border-[#eef1ec]/18 dark:hover:border-[#34d399] ${ink}`}`}>
                  {has(c[0]) && <Check size={14} strokeWidth={3} />}{c[0]}
                </button>
              ))}
            </div>
          )}
          <ul className="mt-4 space-y-2.5">
            {bills.map((b) => (
              <li key={b.id} className={`p-3.5 ${panel}`}>
                <p className={`text-[14.5px] font-semibold ${ink}`}>{b.name || "Unnamed"} <span className={`font-normal ${muted}`}>{oftenName(b.every)}</span></p>
                <div className="mt-2 space-y-2">
                  <NumberBox label={`${b.name}, amount`} hideLabel prefix={symbol} value={b.amount} onChange={(amount) => change(b.id, { amount })} />
                  <WhenPick entry={b} now={now} name={b.name} onChange={(patch) => change(b.id, patch)} />
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center gap-5">
            <button type="button" className={big} onClick={() => setStep(2)}>Next</button>
            <button type="button" className={back} onClick={() => setStep(0)}>Back</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <form className="mt-6" onSubmit={(e) => { e.preventDefault(); finish(true); }}>
          <h3 className={`font-display text-[20px] font-bold ${ink}`}>What&apos;s in your account right now?</h3>
          <p className={`mt-1 text-[14px] leading-6 ${muted}`}>This tells you what&apos;s free to spend and which day gets tight. We never connect to your bank, and it stays on this device.</p>
          <div className={`mt-4 flex items-center gap-1.5 px-3 focus-within:ring-2 focus-within:ring-[#047857]/50 dark:focus-within:ring-[#34d399]/50 ${field}`}>
            <span className={muted}>{symbol}</span>
            <input aria-label="Account balance" inputMode="numeric" autoComplete="off" value={balance ?? ""} onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 12); setBalance(v === "" ? null : Number(v)); }} className={`font-mono-tech h-12 w-full min-w-0 bg-transparent text-[17px] font-semibold tabular-nums outline-none ${ink}`} />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-5">
            <button type="submit" disabled={balance === null} className={big}>Show my calendar</button>
            <button type="button" className={back} onClick={() => finish(false)}>Skip this</button>
            <button type="button" className={back} onClick={() => setStep(1)}>Back</button>
          </div>
        </form>
      )}
    </div>
  );
}
