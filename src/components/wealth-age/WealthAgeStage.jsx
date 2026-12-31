import { useState } from "react";
import { Headline, Pills, Stat } from "@/components/plan/StageParts";
import { stage } from "@/components/plan/styles";
import Cake from "./Cake";

const VIEWS = [
  { id: "money", label: "Your money's age" },
  { id: "you", label: "Your age" },
];
const years = (n) => `${n} year${n === 1 ? "" : "s"}`;
const signed = (n) => (n < 0 ? `−${-n}` : n > 0 ? `+${n}` : "0");

/** The wealth age as a birthday cake, and the reasons behind it. */
export default function WealthAgeStage({ inputs, result, parts, fmt }) {
  const [view, setView] = useState("money");
  const { age, monthlyIncome } = inputs;
  const { wealthAge, savingsRate, netWorth, wealthScore, personality, incomeRelativeNote } = result;
  const gap = age - wealthAge;
  const yours = view === "you";
  const basis = monthlyIncome > 0 ? "a year's income" : "a year's spending";
  const reasons = [
    { text: "Your real age", value: age },
    { text: monthlyIncome > 0 ? `You save ${Math.floor(savingsRate)}% of your income` : "No income to save from", value: signed(parts.savings), change: parts.savings },
    {
      text: netWorth < 0 ? "You owe more than you have" : parts.worth < 0 ? `You have at least ${basis} put away` : parts.year > 0 ? `You have less than ${basis} put away` : "No income or spending to compare with",
      value: signed(parts.worth),
      change: parts.worth,
    },
  ];
  return (
    <section aria-label="Your wealth age" className={stage}>
      <Pills className="mb-5" options={VIEWS} value={view} onChange={setView} label="Whose candles to light" />
      <Headline title={yours ? "You are" : "Your money acts like it's"} value={`${years(yours ? age : wealthAge)} old`} tone={yours ? "#eef1ec" : gap < 0 ? "#f08a75" : "#34d399"}>
        {yours ? "One candle for every year. Now switch back to see your money's cake." : gap > 0 ? `That's ${years(gap)} younger than you. The candles that went out are the years you've gained.` : gap < 0 ? `That's ${years(-gap)} older than you. The red candles are the years to win back.` : "The same as you."}
      </Headline>
      <div className="mt-3">
        <Cake
          lit={yours ? age : wealthAge}
          extra={yours ? 0 : Math.max(0, -gap)}
          out={yours ? 0 : Math.max(0, gap)}
          number={yours ? age : wealthAge}
          label={yours ? `A birthday cake with ${age} candles.` : `A birthday cake with ${wealthAge} lit candles${gap > 0 ? ` and ${gap} blown out` : gap < 0 ? `, ${-gap} of them red` : ""}.`}
        />
      </div>
      <dl className="mt-4 divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.03] px-4">
        {reasons.map((r) => (
          <div key={r.text} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-[13.5px] leading-5 text-[#eef1ec]/80">{r.text}</dt>
            <dd className={`font-mono-tech flex-none text-[15px] font-semibold tabular-nums ${r.change < 0 ? "text-[#34d399]" : r.change > 0 ? "text-[#f08a75]" : "text-[#eef1ec]"}`}>{r.value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-[13.5px] font-semibold text-[#eef1ec]">Your wealth age</dt>
          <dd className="font-mono-tech text-[17px] font-bold tabular-nums text-[#eef1ec]">{wealthAge}</dd>
        </div>
      </dl>
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <Stat label="Net worth" value={fmt(netWorth)} />
        <Stat label="Wealth score" value={`${wealthScore} of 100`} />
      </div>
      <p className="mt-3 text-[12.5px] leading-5 text-[#eef1ec]/65">
        {incomeRelativeNote ?? `Your type: ${personality}. The score adds your savings rate and how much of ${basis} you've put away.`} This is a quick check to motivate you, not financial planning.
      </p>
    </section>
  );
}
