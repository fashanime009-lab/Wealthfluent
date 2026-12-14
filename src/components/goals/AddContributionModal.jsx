import { useState } from "react";
import { addContribution } from "@/services/personalGoals";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { currencies } from "@/data/currencies";
import { goalEmoji, goalStats } from "./goalMath";
import Sheet, { fieldClass, fieldLabel, fieldInput, primaryBtn } from "./Sheet";

// A tidy round number near x (for the quick-amount chips).
function roundNice(x) {
  if (x <= 0) return 0;
  const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(x)) - 1));
  return Math.ceil(x / p) * p;
}

// Log money put toward a goal (or taken out of it).
export default function AddContributionModal({ open, onClose, goal, onAdded }) {
  const { settings } = useSettings();
  const symbol = (currencies.find((c) => c.code === settings.currency) || currencies[0]).symbol;
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [withdraw, setWithdraw] = useState(false);

  if (!goal) return null;
  const s = goalStats(goal);
  const fmt = (v) => formatCurrency(v, settings.currency);

  const chips = [
    ...(s.needPerMonth > 0 ? [{ v: roundNice(s.needPerMonth), label: "this month's share" }] : []),
    ...[0.01, 0.05, 0.1].map((f) => ({ v: roundNice(s.target * f) })),
    ...(s.remaining > 0 ? [{ v: s.remaining, label: "the rest" }] : []),
  ].filter((c, i, arr) => c.v > 0 && arr.findIndex((x) => x.v === c.v) === i);

  const n = Number(amount) || 0;
  const after = Math.max(0, s.saved + (withdraw ? -n : n));
  const afterPct = s.target ? Math.min(100, (after / s.target) * 100) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!n) return;
    const updated = addContribution(goal.id, withdraw ? -n : n, note.trim());
    onAdded?.(updated, s);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} eyebrow={`${goalEmoji(goal)} ${goal.title}`} title={withdraw ? "Take money out" : "Add money"}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex rounded-full bg-[#111814]/[0.05] p-1 dark:bg-[#eef1ec]/8">
          {[
            [false, "Add"],
            [true, "Take out"],
          ].map(([w, label]) => (
            <button
              key={label}
              type="button"
              onClick={() => setWithdraw(w)}
              className={`h-9 flex-1 rounded-full text-[13px] font-bold transition ${
                withdraw === w ? "bg-[#ffffff] text-[#111814] shadow-sm dark:bg-[#0b1210] dark:text-[#eef1ec]" : "text-[#111814]/55 dark:text-[#eef1ec]/55"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <label className={fieldClass}>
          <span className={fieldLabel}>Amount ({symbol})</span>
          <input
            type="number"
            inputMode="decimal"
            required
            min="1"
            autoFocus
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="5000"
            className={`${fieldInput} font-mono-tech text-[24px] tabular-nums`}
          />
        </label>

        {!withdraw && (
          <div className="flex flex-wrap gap-1.5">
            {chips.map((c) => (
              <button
                key={c.v}
                type="button"
                onClick={() => setAmount(String(Math.round(c.v)))}
                className="rounded-full bg-[#047857]/8 px-3 py-1.5 text-[12.5px] font-bold text-[#047857] transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 dark:text-[#34d399]"
              >
                <span className="font-mono-tech">{fmt(c.v)}</span>
                {c.label && <span className="font-semibold opacity-70"> · {c.label}</span>}
              </button>
            ))}
          </div>
        )}

        <label className={fieldClass}>
          <span className={fieldLabel}>Note (optional)</span>
          <input type="text" maxLength={80} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Bonus, salary day" className={fieldInput} />
        </label>

        <div className="rounded-2xl bg-[#f4f7f2] p-4 dark:bg-[#ffffff]/[0.04]">
          <div className="flex items-baseline justify-between text-[12.5px] text-[#111814]/60 dark:text-[#eef1ec]/55">
            <span>After this</span>
            <span className="font-mono-tech font-semibold text-[#111814] dark:text-[#eef1ec]">
              {fmt(after)} <span className="font-normal text-[#111814]/45 dark:text-[#eef1ec]/40">of {fmt(s.target)}</span>
            </span>
          </div>
          <div className="relative mt-2.5 h-2.5 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10">
            <div className="absolute inset-y-0 left-0 rounded-full bg-[#047857]/35 transition-[width] duration-500 dark:bg-[#34d399]/35" style={{ width: `${afterPct}%` }} />
            <div className="absolute inset-y-0 left-0 rounded-full bg-[#047857] dark:bg-[#34d399]" style={{ width: `${Math.min(s.pct, afterPct)}%` }} />
          </div>
          <p className="mt-2 text-[12px] font-semibold text-[#047857] dark:text-[#34d399]">
            {afterPct >= 100 ? "🎉 That reaches your goal!" : `${afterPct.toFixed(0)}% of the way there`}
          </p>
        </div>

        <button type="submit" className={`${primaryBtn} w-full`}>
          {withdraw ? "Take it out" : n ? `Add ${fmt(n)}` : "Add"}
        </button>
      </form>
    </Sheet>
  );
}
