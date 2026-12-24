const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/60 dark:text-[#eef1ec]/60";

/**
 * "What would flip it to …": where each input would have to be for a tie.
 * flips  [{ label, now, at, show }]: `at` is a number shown with `show`, or
 *        null when no value changes the winner
 * note   optional line under the list
 */
export default function FlipCard({ other, flips, note }) {
  return (
    <div className="rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-6 dark:border-[#eef1ec]/10 dark:bg-[#0f1714] sm:p-7">
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What would flip it to {other}</h2>
      <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>Change one of these, keep the rest, and the two sides tie here.</p>
      <dl className="mt-4 space-y-2.5">
        {flips.map((f) => (
          <div key={f.label} className="flex items-center justify-between gap-4 rounded-xl bg-[#f6f7f3] px-4 py-3 dark:bg-[#0b1210]">
            <dt className="min-w-0">
              <span className={`block text-[13.5px] font-semibold ${ink}`}>{f.label}</span>
              <span className={`block text-[12.5px] ${muted}`}>Yours: {f.now}</span>
            </dt>
            <dd className={`text-right font-semibold tabular-nums ${f.at === null ? `text-[13px] ${muted}` : "font-mono-tech text-[16px] text-[#047857] dark:text-[#34d399]"}`}>
              {f.at === null ? "Won't flip it" : f.show(f.at)}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className={`mt-4 text-[13.5px] leading-6 ${muted}`}>{note}</p>}
    </div>
  );
}
