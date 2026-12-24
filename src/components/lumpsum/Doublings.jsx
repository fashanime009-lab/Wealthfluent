import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { inYears } from "@/components/plan/time";

/** How long the money takes to double, and double again. */
export default function Doublings({ amount, months, years, fmt }) {
  const rounds = [1, 2, 3, 4].map((n) => ({ n, value: amount * 2 ** n, at: Math.ceil(months * n - 1e-9) }));
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>It doubles every {inYears(rounds[0].at)}</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>Each doubling takes the same time, but adds twice as much as the one before.</p>
      <ol className="mt-4 space-y-2.5">
        {rounds.map((r) => (
          <li key={r.n} className={`flex items-center justify-between gap-4 px-4 py-3.5 ${panel}`}>
            <span>
              <span className={`block font-mono-tech text-[15px] font-semibold tabular-nums ${ink}`}>{fmt(r.value)}</span>
              <span className={`mt-0.5 block text-[12.5px] ${muted}`}>
                {2 ** r.n} times what you put in{r.at > years * 12 ? ", if you stay longer" : ""}
              </span>
            </span>
            <span className={`flex-none text-right text-[13.5px] font-semibold ${r.at > years * 12 ? muted : green}`}>{inYears(r.at)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
