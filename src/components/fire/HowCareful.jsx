import { card, green, ink, muted, panel } from "@/components/plan/styles";

/**
 * What a bigger FIRE number costs in years, and what it buys in safety.
 * options  [{ multiple, number, age, lasted, of }]
 */
export default function HowCareful({ options, value, onChange, until, fmt }) {
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>Is 25 times your spending enough?</h2>
      <p className={`mt-1 max-w-[76ch] text-[13.5px] leading-6 ${muted}`}>
        We stopped work on the day each number was reached, then spent from it until {until} in every stretch since 1928, with 75% in US shares and the rest in US bonds.
      </p>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {options.map((o) => {
          const chosen = o.multiple === value;
          return (
            <li key={o.multiple} className={`flex flex-col p-4 ${panel} ${chosen ? "ring-2 ring-[#047857] dark:ring-[#34d399]" : ""}`}>
              <p className={`text-[14px] font-semibold ${ink}`}>{o.multiple}× a year&apos;s spending</p>
              <p className={`font-mono-tech mt-0.5 text-[13px] tabular-nums ${muted}`}>{fmt(o.number)} today</p>
              <p className={`font-display mt-3 text-[24px] font-extrabold leading-tight tracking-[-0.02em] ${ink}`}>{o.age === null ? "Not in 60 years" : `Free at ${o.age}`}</p>
              <p className={`mt-1 text-[13.5px] font-semibold ${o.of && o.lasted === o.of ? green : ink}`}>
                {o.of ? `Lasted to ${until} in ${o.lasted} of ${o.of}` : "Nothing to test"}
              </p>
              <button
                type="button"
                aria-pressed={chosen}
                onClick={() => onChange(o.multiple)}
                className={`mt-4 h-10 rounded-full border px-4 text-[13px] font-bold transition ${
                  chosen ? "border-[#047857] bg-[#047857] text-white dark:border-[#34d399] dark:bg-[#34d399] dark:text-[#0b1210]" : `border-[#111814]/15 hover:border-[#047857] dark:border-[#eef1ec]/15 dark:hover:border-[#34d399] ${ink}`
                }`}
              >
                {chosen ? `Using ${o.multiple}×` : `Use ${o.multiple}×`}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
