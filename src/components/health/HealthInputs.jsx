import { Check } from "lucide-react";
import NumberBox from "@/components/plan/NumberBox";
import { card, ink, muted } from "@/components/plan/styles";

const note = "text-[12.5px] leading-5 text-[#92580a] dark:text-[#f2c14e]";

export default function HealthInputs({ profile, onChange, symbol, isExample, ready, dirty, savedOn, failed, onSave, onStart }) {
  const set = (key) => (value) => onChange({ [key]: value });
  const box = (key, label, hint) => <NumberBox label={label} prefix={symbol} value={profile[key]} onChange={set(key)} hint={hint} />;

  return (
    <div className={`p-5 sm:p-6 ${card}`}>
      <h2 className={`font-display text-[19px] font-bold tracking-[-0.01em] ${ink}`}>{isExample ? "The example's numbers" : "Your numbers"}</h2>
      <p className={`mt-1 text-[13px] leading-5 ${muted}`}>Rough figures are fine. Nothing is sent to us.</p>

      <fieldset className="mt-5">
        <legend className={`text-[13.5px] font-bold ${ink}`}>Each month</legend>
        <div className="mt-3 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
          {box("monthlyIncome", "Money in", "After tax")}
          {box("monthlyExpenses", "Money out", "Everything, including loan payments")}
          {box("monthlyDebtPayments", "Of that, loan payments", "Home, car, cards. 0 if none")}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className={`text-[13.5px] font-bold ${ink}`}>In total</legend>
        <div className="mt-3 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
          {box("emergencyFundAmount", "Emergency fund", "Cash you could use this week")}
          {box("totalAssets", "Everything you own", "Savings, investments and property, with the emergency fund")}
          {box("totalLiabilities", "Everything you owe", "What's left on all loans and cards")}
        </div>
      </fieldset>

      <div className="mt-4 space-y-2" role="status">
        {profile.totalLiabilities > 0 && !(profile.monthlyDebtPayments > 0) && (
          <p className={note}>Add your monthly loan payments for a fairer debt score. Without them, it&apos;s judged on the whole amount you owe.</p>
        )}
        {profile.monthlyDebtPayments > 0 && !(profile.totalLiabilities > 0) && <p className={note}>You pay loans each month, so add what you still owe.</p>}
        {profile.monthlyDebtPayments > profile.monthlyExpenses && profile.monthlyExpenses > 0 && (
          <p className={note}>Loan payments are higher than money out. Money out should include them.</p>
        )}
        {profile.emergencyFundAmount > profile.totalAssets && <p className={note}>Your emergency fund is more than everything you own. Add it to that total.</p>}
      </div>

      <div className="mt-5 border-t border-[#111814]/10 pt-5 dark:border-[#eef1ec]/10">
        {isExample ? (
          <button type="button" onClick={onStart} className="h-11 rounded-full bg-[#047857] px-6 text-[14px] font-bold text-white transition hover:bg-[#065f46]">
            Use my own numbers
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={onSave}
              disabled={!ready || !dirty}
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#047857] px-6 text-[14px] font-bold text-white transition enabled:hover:bg-[#065f46] disabled:opacity-45"
            >
              <Check size={16} /> Save this checkup
            </button>
            <p role="status" className={`text-[13px] leading-5 ${failed ? "text-[#b42318] dark:text-[#f3877c]" : muted}`}>
              {failed
                ? "Your browser isn't letting us save. Your score still works."
                : !ready
                  ? "Add money in and money out to see your score."
                  : dirty
                    ? "Not saved yet"
                    : `Saved for ${savedOn}, on this device only`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
