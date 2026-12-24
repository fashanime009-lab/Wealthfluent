import { useId, useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { MAX_DEBTS } from "@/services/tools/debtPlan";
import NumberBox from "@/components/plan/NumberBox";
import { planColor } from "@/components/plan/colors";
import { card, field, green, ink, muted, panel } from "@/components/plan/styles";

const KINDS = ["Credit card", "Personal loan", "Car loan", "Education loan", "Home loan", "Family or friend"];

function Editor({ debt, symbol, onChange, onDone, onRemove }) {
  const nameId = useId();
  return (
    <div className={`p-4 sm:p-5 ${panel}`}>
      <label htmlFor={nameId} className={`text-[13px] font-semibold ${ink}`}>Name</label>
      <input
        id={nameId}
        value={debt.name}
        maxLength={40}
        onChange={(e) => onChange({ name: e.target.value })}
        placeholder="Credit card, car loan…"
        className={`mt-1.5 h-11 w-full px-3 text-[15px] outline-none focus:ring-2 focus:ring-[#047857]/50 dark:focus:ring-[#34d399]/50 ${field} ${ink}`}
      />
      <div className="mt-4 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
        <div className="min-[420px]:col-span-2">
          <NumberBox label="Amount you still owe" prefix={symbol} value={debt.balance} onChange={(balance) => onChange({ balance })} />
        </div>
        <NumberBox label="Interest rate a year" suffix="%" max={100} value={debt.rate} onChange={(rate) => onChange({ rate })} />
        <NumberBox label="Monthly payment" prefix={symbol} value={debt.minPayment} onChange={(minPayment) => onChange({ minPayment })} hint="The EMI, or a card's minimum" />
      </div>
      <div className="mt-5 flex items-center justify-between">
        <button type="button" onClick={onRemove} className="inline-flex h-10 items-center gap-1.5 text-[13.5px] font-semibold text-[#b42318] dark:text-[#f3877c]">
          <Trash2 size={15} /> Remove
        </button>
        <button type="button" onClick={onDone} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#047857] px-5 text-[13.5px] font-bold text-white transition hover:bg-[#065f46]">
          <Check size={15} /> Done
        </button>
      </div>
    </div>
  );
}

// What's missing or worrying about a debt, in one line.
function note(debt, fmt) {
  const interest = (debt.balance * debt.rate) / 1200;
  if (!debt.minPayment) return "Add the monthly payment, or it only gets paid from your extra money.";
  if (interest >= debt.minPayment) return `Interest is about ${fmt(interest)} a month, so this payment alone never clears it.`;
  return null;
}

export default function DebtList({ debts, editing, setEditing, onAdd, onChange, onRemove, clearedIds, fmt, symbol }) {
  const [adding, setAdding] = useState(false);
  const choosing = adding || debts.length === 0;

  return (
    <div className={`p-5 sm:p-6 ${card}`}>
      <div className="flex items-center justify-between gap-3">
        <h2 className={`font-display text-[19px] font-bold tracking-[-0.01em] ${ink}`}>Your debts</h2>
        {!choosing && debts.length < MAX_DEBTS && (
          <button type="button" onClick={() => setAdding(true)} className={`inline-flex h-10 items-center gap-1 rounded-full bg-[#047857]/10 px-4 text-[13.5px] font-bold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}>
            <Plus size={15} /> Add a debt
          </button>
        )}
      </div>

      {choosing && (
        <div className={`mt-4 p-4 ${panel}`}>
          <p className={`text-[14px] font-semibold ${ink}`}>{debts.length ? "What kind of debt?" : "Start with one. What kind of debt is it?"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[...KINDS, "Something else"].map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  onAdd(kind === "Something else" ? "" : kind);
                  setAdding(false);
                }}
                className={`h-10 rounded-full border border-[#111814]/12 bg-[#ffffff] px-4 text-[13.5px] font-semibold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:bg-[#0f1714] dark:hover:border-[#34d399] ${ink}`}
              >
                {kind}
              </button>
            ))}
          </div>
          {debts.length > 0 && (
            <button type="button" onClick={() => setAdding(false)} className={`mt-3 text-[13px] font-semibold ${muted}`}>Cancel</button>
          )}
        </div>
      )}

      <ul className="mt-4 space-y-2.5">
        {debts.map((d) => {
          const warning = d.balance > 0 && note(d, fmt);
          return (
            <li key={d.id}>
              {editing === d.id ? (
                <Editor debt={d} symbol={symbol} onChange={(change) => onChange(d.id, change)} onDone={() => setEditing(null)} onRemove={() => onRemove(d.id)} />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditing(d.id)}
                  className={`group block w-full px-4 py-3.5 text-left transition hover:ring-1 hover:ring-[#047857]/40 dark:hover:ring-[#34d399]/40 ${panel}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="h-9 w-2 flex-none rounded-full" style={{ backgroundColor: planColor(d) }} />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-[14.5px] font-semibold ${ink}`}>{d.name || "Unnamed debt"}</span>
                      <span className={`block text-[12.5px] ${muted}`}>
                        {clearedIds.has(d.id) ? (debts.some((o) => o.balance > 0) ? `Its ${fmt(d.minPayment)} a month now goes to the next debt` : "Paid off") : `${d.rate}% a year · ${fmt(d.minPayment)} a month`}
                      </span>
                    </span>
                    <span className={`font-mono-tech text-[15.5px] font-semibold tabular-nums ${ink}`}>{d.balance > 0 ? fmt(d.balance) : clearedIds.has(d.id) ? "Cleared" : "Add amount"}</span>
                    <Pencil size={14} className={`flex-none ${muted}`} aria-label="Edit" />
                  </span>
                  {warning && <span className="mt-2 block text-[12.5px] leading-5 text-[#92580a] dark:text-[#f2c14e]">{warning}</span>}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
