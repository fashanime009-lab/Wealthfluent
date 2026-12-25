import { useState } from "react";
import { Download, Plus, X } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { card, field, green, ink, muted, panel } from "@/components/plan/styles";
import { KINDS, MAX_ITEMS, monthly } from "@/services/tools/budgetPlan";
import { KIND, MORE_ITEMS } from "./kinds";

function Row({ item, symbol, fmt, onChange, onRemove }) {
  const name = item.name || "Unnamed item";
  return (
    <li className={`p-3 ${panel}`}>
      <div className="flex items-center gap-2">
        <input
          value={item.name}
          maxLength={40}
          aria-label="Name"
          placeholder="Name it"
          onChange={(e) => onChange({ name: e.target.value })}
          className={`h-9 w-full min-w-0 rounded-md bg-transparent px-1 text-[14.5px] font-semibold outline-none focus:ring-2 focus:ring-[#047857]/50 dark:focus:ring-[#34d399]/50 ${ink}`}
        />
        <button type="button" onClick={onRemove} aria-label={`Remove ${name}`} className={`grid h-9 w-9 flex-none place-items-center rounded-full transition hover:bg-[#111814]/5 dark:hover:bg-[#eef1ec]/10 ${muted}`}>
          <X size={16} />
        </button>
      </div>
      <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <NumberBox label={`${name}, amount`} hideLabel prefix={symbol} value={item.amount} onChange={(amount) => onChange({ amount })} />
        <select
          aria-label={`${name}, how often`}
          value={item.every}
          onChange={(e) => onChange({ every: Number(e.target.value) })}
          className={`h-[46px] px-2 text-[13.5px] font-semibold ${field} ${ink}`}
        >
          <option value={1}>a month</option>
          <option value={3}>every 3 months</option>
          <option value={12}>a year</option>
        </select>
      </div>
      {item.every > 1 && item.amount > 0 && <p className={`mt-1.5 px-1 text-[12.5px] ${muted}`}>Set aside {fmt(monthly(item))} a month</p>}
    </li>
  );
}

function Group({ kind, plan, total, symbol, fmt, onAdd, onItem, onRemove }) {
  const [adding, setAdding] = useState(false);
  const items = plan.items.filter((i) => i.kind === kind);
  const have = new Set(items.map((i) => i.name));
  return (
    <section className={`p-5 sm:p-6 ${card}`} aria-label={KIND[kind].name}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={`font-display flex items-center gap-2 text-[19px] font-bold tracking-[-0.01em] ${ink}`}>
          <span className="h-3 w-3 flex-none rounded-[3px]" style={{ backgroundColor: KIND[kind].color }} />
          {KIND[kind].name}
        </h2>
        <p className={`font-mono-tech text-[15px] font-semibold tabular-nums ${ink}`}>{fmt(total)}</p>
      </div>
      <p className={`mt-0.5 text-[13px] leading-5 ${muted}`}>{KIND[kind].hint}</p>
      <ul className="mt-3.5 space-y-2">
        {items.map((i) => (
          <Row key={i.id} item={i} symbol={symbol} fmt={fmt} onChange={(patch) => onItem(i.id, patch)} onRemove={() => onRemove(i.id)} />
        ))}
      </ul>
      {plan.items.length < MAX_ITEMS &&
        (adding ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {[...MORE_ITEMS[kind].filter((n) => !have.has(n)), "Something else"].map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  onAdd(kind, name === "Something else" ? "" : name);
                  setAdding(false);
                }}
                className={`h-10 rounded-full border border-[#111814]/12 px-4 text-[13.5px] font-semibold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`}
              >
                {name}
              </button>
            ))}
            <button type="button" onClick={() => setAdding(false)} className={`h-10 px-2 text-[13px] font-semibold ${muted}`}>Cancel</button>
          </div>
        ) : (
          <button type="button" onClick={() => setAdding(true)} aria-label={`Add to ${KIND[kind].name}`} className={`mt-3 inline-flex h-10 items-center gap-1 rounded-full bg-[#047857]/10 px-4 text-[13.5px] font-bold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}>
            <Plus size={15} /> Add
          </button>
        ))}
    </section>
  );
}

export default function BudgetItems({ plan, sums, symbol, fmt, onPay, onAdd, onItem, onRemove, onDownload }) {
  return (
    <>
      <div className={`p-5 sm:p-6 ${card}`}>
        <NumberBox label="Take-home pay a month" prefix={symbol} value={plan.pay} onChange={onPay} hint="What reaches your bank after tax. If it changes, use your lowest usual month." />
      </div>
      {KINDS.map((kind) => (
        <Group key={kind} kind={kind} plan={plan} total={sums.totals[kind]} symbol={symbol} fmt={fmt} onAdd={onAdd} onItem={onItem} onRemove={onRemove} />
      ))}
      {sums.used > 0 && (
        <button type="button" onClick={onDownload} className={`inline-flex h-10 items-center gap-1.5 text-[13.5px] font-semibold ${green}`}>
          <Download size={15} /> Download my budget as a spreadsheet
        </button>
      )}
    </>
  );
}
