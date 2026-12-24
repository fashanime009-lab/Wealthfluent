import { stage } from "@/components/plan/styles";
import { calculateHomeAffordability, homeLimit } from "@/services/calculators/homeAffordability";
import HomeTower from "./HomeTower";
import { COLORS } from "./colors";

const ANSWERS = {
  Excellent: { head: "Yes, comfortably.", tone: "text-[#34d399]" },
  Good: { head: "Yes, it fits.", tone: "text-[#34d399]" },
  Caution: { head: "It's a stretch.", tone: "text-[#f2c14e]" },
  "High Risk": { head: "Not on these numbers.", tone: "text-[#ff8f7c]" },
};
const RISES = [0, 1, 2];

/** The answer, the home against the visitor's limit, and where the month goes. */
export default function HomeStage({ inputs, rise, setRise, fmt }) {
  const at = { ...inputs, interestRate: inputs.interestRate + rise };
  const { estimatedEMI: emi, debtToIncomeRatio, monthlyCashAfterEMI: left, recommendation } = calculateHomeAffordability(at);
  const limit = homeLimit(at, 40);
  const comfort = homeLimit(at, 30);
  const missing = !(inputs.monthlyIncome > 0) ? "Enter your income to see." : !(inputs.propertyPrice > 0) ? "Enter a price to check." : null;
  const answer = missing ? { head: missing, tone: "text-[#eef1ec]" } : ANSWERS[recommendation];
  const short = inputs.propertyPrice - limit.price;

  const month = [
    { label: "Living costs", value: inputs.monthlyExpenses, color: "#8a968f" },
    { label: "Other EMIs", value: inputs.existingEMI, color: "#338ced" },
    { label: "This EMI", value: emi, color: left < 0 || debtToIncomeRatio > 40 ? COLORS.over : COLORS.loan },
    { label: "Left over", value: Math.max(0, left), color: "#eef1ec" },
  ].filter((p) => p.value > 0);
  const whole = month.reduce((sum, p) => sum + p.value, 0) || 1;

  return (
    <section aria-label="Can you afford it" className={stage}>
      <div aria-live="polite">
        <p className="font-display text-[17px] font-bold text-[#eef1ec]">Can you afford it?</p>
        <p className={`font-display mt-1 text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[44px] ${answer.tone}`}>{answer.head}</p>
        {inputs.monthlyIncome > 0 && (
          <p className="mt-3 text-[14.5px] leading-6 text-[#eef1ec]/80">
            {!missing && (
              <>
                The EMI is <strong className="font-semibold text-[#eef1ec]">{fmt(emi)}</strong>, and {inputs.existingEMI > 0 ? "all your EMIs take" : "it takes"}{" "}
                <strong className="font-semibold text-[#eef1ec]">{debtToIncomeRatio.toFixed(0)}%</strong> of your income.{" "}
              </>
            )}
            {short >= 1
              ? `This home is ${fmt(short)} above your limit${limit.cashDecides ? ", which is set by what's left after your living costs" : ""}.`
              : `Up to ${fmt(comfort.price)} would be comfortable, and ${fmt(limit.price)} is the most.`}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Test a rate rise">
        {RISES.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={r === rise}
            onClick={() => setRise(r)}
            className={`h-9 rounded-full px-3.5 text-[12.5px] font-semibold transition ${r === rise ? "bg-[#eef1ec] text-[#0b1210]" : "bg-white/10 text-[#eef1ec]/85 hover:bg-white/20"}`}
          >
            {r === 0 ? `At ${inputs.interestRate}%` : `If it rises to ${Math.round((inputs.interestRate + r) * 100) / 100}%`}
          </button>
        ))}
      </div>

      <div className="mt-5">
        <HomeTower
          price={inputs.propertyPrice}
          down={inputs.downPayment}
          limit={limit.price}
          fmt={fmt}
          label={`The home costs ${fmt(inputs.propertyPrice)}. The most your income carries is ${fmt(limit.price)}.`}
        />
      </div>
      <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12.5px] text-[#eef1ec]/80">
        {[
          ["Your down payment", COLORS.down],
          ["Loan you can carry", COLORS.loan],
          ...(short >= 1 ? [["Above your limit", COLORS.over]] : []),
        ].map(([text, color]) => (
          <li key={text}>
            <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: color }} />
            {text}
          </li>
        ))}
      </ul>

      <div className="mt-5 border-t border-white/10 pt-5">
        <p className="text-[13.5px] font-semibold text-[#eef1ec]">Your month with this home</p>
        <div className="mt-3 flex h-3.5 gap-[2px] overflow-hidden rounded-full" aria-hidden="true">
          {month.map((p) => (
            <div key={p.label} style={{ width: `${(p.value / whole) * 100}%`, backgroundColor: p.color }} />
          ))}
        </div>
        <dl className="mt-3 grid grid-cols-1 gap-x-6 sm:grid-cols-2 gap-y-1.5 text-[13px]">
          {month.map((p) => (
            <div key={p.label} className="flex flex-wrap items-baseline justify-between gap-x-2">
              <dt className="text-[#eef1ec]/70">
                <span className="mr-1.5 inline-block h-2 w-2 rounded-[2px]" style={{ backgroundColor: p.color }} />
                {p.label}
              </dt>
              <dd className="font-mono-tech font-semibold tabular-nums text-[#eef1ec]">{fmt(p.value)}</dd>
            </div>
          ))}
        </dl>
        {left < 0 && <p className="mt-3 text-[13.5px] font-semibold text-[#ff8f7c]">You&apos;d be {fmt(-left)} short every month.</p>}
      </div>
    </section>
  );
}
