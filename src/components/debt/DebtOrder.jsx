import { addMonths, monthName } from "@/services/tools/months";
import { card, green, ink, muted } from "@/components/plan/styles";

const ORDERS = [
  { key: "avalanche", title: "Highest rate first", name: "Avalanche" },
  { key: "snowball", title: "Smallest debt first", name: "Snowball" },
];

/** Which debt gets the extra money: both orders side by side, as real results. */
export default function DebtOrder({ plan, debts, compare, onChange, fmt }) {
  const { avalanche, snowball, interestSaved, monthsSaved } = compare;
  const nameOf = (id) => debts.find((d) => d.id === id)?.name || "Unnamed debt";
  const firstWin = (r) => ({ id: r.payoffOrder[0], month: r.payoffMonth[r.payoffOrder[0]] });
  const early = firstWin(avalanche).month - firstWin(snowball).month;

  const verdict =
    debts.length < 2
      ? "With one debt, the order makes no difference."
      : interestSaved === null
        ? "Pay a little more each month to compare the two."
        : interestSaved < 1 && early === 0
          ? "For these debts, both orders come out the same."
          : `Highest rate first saves ${fmt(interestSaved)}${monthsSaved > 0 ? ` and ${monthsSaved} month${monthsSaved === 1 ? "" : "s"}` : ""}.${
              early > 0 ? ` Smallest first clears a debt ${early} month${early === 1 ? "" : "s"} earlier, if a quick win keeps you going.` : ""
            }`;

  return (
    <fieldset className={`p-5 sm:p-6 ${card}`}>
      <legend className="sr-only">Which debt gets the extra money first</legend>
      <p className={`font-display text-[19px] font-bold tracking-[-0.01em] ${ink}`} aria-hidden="true">Where the extra goes first</p>
      <div className="mt-4 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
        {ORDERS.map(({ key, title, name }) => {
          const r = compare[key];
          const on = plan.strategy === key;
          const win = firstWin(r);
          return (
            <label
              key={key}
              className={`cursor-pointer rounded-xl border-2 p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#34d399] ${
                on ? "border-[#047857] bg-[#047857]/[0.06] dark:border-[#34d399] dark:bg-[#34d399]/[0.07]" : "border-transparent bg-[#f6f7f3] hover:border-[#111814]/15 dark:bg-[#0b1210] dark:hover:border-[#eef1ec]/15"
              }`}
            >
              <input type="radio" name="debt-order" checked={on} onChange={() => onChange(key)} className="sr-only" />
              <span className={`block text-[14.5px] font-bold ${ink}`}>{title}</span>
              <span className={`block text-[12.5px] ${muted}`}>The {name.toLowerCase()} method</span>
              <span className={`mt-2 block font-mono-tech text-[15px] font-semibold tabular-nums ${on ? green : ink}`}>
                {r.months ? `${fmt(r.totalInterest)} interest` : "Never clears"}
              </span>
              {win.id && (
                <span className={`mt-1 block text-[12.5px] leading-5 ${muted}`}>
                  {nameOf(win.id)} gone in {monthName(addMonths(plan.month, win.month - 1), "short")}
                </span>
              )}
            </label>
          );
        })}
      </div>
      <p className={`mt-3 text-[13px] leading-5 ${muted}`}>{verdict}</p>
    </fieldset>
  );
}
