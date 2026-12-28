import { useState } from "react";
import NumberBox from "@/components/plan/NumberBox";
import { field, green, ink, muted } from "@/components/plan/styles";
import { assetOf, isEmergency, isInvestment, isLoan, maybeLoan } from "@/services/tools/budgetItems";
import { ASSETS } from "@/services/tools/riskPlan";

export function AssetSelect({ value, name, onChange }) {
  return (
    <select aria-label={`${name}, held in`} value={value} onChange={(e) => onChange(e.target.value)} className={`h-[46px] w-full px-2 text-[13.5px] font-semibold ${field} ${ink}`}>
      {ASSETS.map((a) => <option key={a.key} value={a.key}>{a.key === "bonds" ? "Bonds, FDs" : a.label}</option>)}
    </select>
  );
}

const label = `text-[13px] font-semibold ${ink}`;

/** What the other tools need to know about a loan or some savings. */
export default function ItemDetails({ item, symbol, onChange }) {
  const [asked, setAsked] = useState(false);
  const name = item.name || "Unnamed item";
  const note = (text) => <p className={`col-span-full text-[12px] leading-4 ${muted}`}>{text}</p>;
  const grid = "mt-3 grid grid-cols-2 items-end gap-2 border-t border-[#111814]/8 pt-3 dark:border-[#eef1ec]/10";

  if (maybeLoan(item) && !asked) {
    return (
      <button type="button" onClick={() => setAsked(true)} className={`mt-1 min-h-10 px-1 text-left text-[13px] font-semibold ${green}`}>
        It&apos;s a home loan: add what I owe
      </button>
    );
  }
  if (isLoan(item) || maybeLoan(item)) {
    return (
      <div className={grid}>
        <NumberBox label="Still owed" prefix={symbol} value={item.owed ?? 0} onChange={(v) => onChange({ owed: v || null })} />
        <NumberBox label="Interest a year" suffix="%" max={100} value={item.rate ?? 0} onChange={(v) => onChange({ rate: v || null })} />
        {note("Goes to your Debt Payoff Planner and Health Checkup.")}
      </div>
    );
  }
  if (isEmergency(item)) {
    return (
      <div className={grid}>
        <NumberBox label="Saved so far" prefix={symbol} value={item.worth ?? 0} onChange={(v) => onChange({ worth: v || null })} />
        {note("Goes to your Health Checkup.")}
      </div>
    );
  }
  if (isInvestment(item)) {
    return (
      <div className={grid}>
        <NumberBox label="Worth today" prefix={symbol} value={item.worth ?? 0} onChange={(v) => onChange({ worth: v || null })} />
        <div>
          <span className={label} aria-hidden="true">Held in</span>
          <div className="mt-1.5"><AssetSelect value={assetOf(item)} name={name} onChange={(asset) => onChange({ asset })} /></div>
        </div>
        {note("Goes to your Risk Analyzer and Health Checkup.")}
      </div>
    );
  }
  return null;
}
