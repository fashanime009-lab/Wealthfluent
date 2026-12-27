import { Link } from "react-router-dom";
import { Check, Wallet } from "lucide-react";
import { card, green, ink, muted } from "./styles";

const solid = "inline-flex min-h-10 items-center rounded-full bg-[#047857] px-5 py-2 text-[13.5px] font-bold text-white transition hover:bg-[#065f46]";
const outline = `inline-flex min-h-10 items-center rounded-full border border-[#111814]/15 px-5 py-2 text-[13.5px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`;

/**
 * Offers the visitor's saved budget to a tool. Nothing changes until they
 * press. actions: [{ label, onClick } or { label, to }], the main one first.
 */
export default function BudgetStrip({ matched = false, title, note, actions = [], className = "mt-4" }) {
  const Icon = matched ? Check : Wallet;
  return (
    <section aria-label="From your budget" className={`flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-3.5 ${card} ${className}`}>
      <div className="flex min-w-0 flex-1 basis-[280px] items-start gap-3" role="status">
        <Icon size={18} className={`mt-[3px] flex-none ${green}`} aria-hidden="true" />
        <div className="min-w-0">
          <p className={`text-[14px] font-semibold leading-6 ${ink}`}>{title}</p>
          {note && <p className={`text-[13px] leading-5 ${muted}`}>{note}</p>}
        </div>
      </div>
      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {actions.map((a, i) =>
            a.to ? (
              <Link key={a.label} to={a.to} className={i ? outline : solid}>{a.label}</Link>
            ) : (
              <button key={a.label} type="button" onClick={a.onClick} className={i ? outline : solid}>{a.label}</button>
            )
          )}
        </div>
      )}
    </section>
  );
}
