import { card, ink, muted } from "@/components/plan/styles";
import { FIRST_YEAR, LAST_YEAR, LEVELS, LEVEL_HISTORY, YEARS_COUNT, lossesOver } from "@/services/tools/riskPlan";

const LOSSES = LEVELS.map((l) => [1, 5, 10].map((n) => lossesOver(l.mix, n)));
const percent = ({ lost, total }) => (lost === 0 ? "Never" : `${Math.max(1, Math.round((lost / total) * 100))}%`);

/** All five example mixes and what real years did to them. */
export default function RiskMixes({ chosen }) {
  const head = `whitespace-nowrap px-3 py-2.5 text-right font-semibold ${ink}`;
  return (
    <div className={`p-5 sm:p-7 ${card}`}>
      <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What {YEARS_COUNT} real years did to each mix</h2>
      <p className={`mt-1 max-w-[70ch] text-[13.5px] leading-6 ${muted}`}>
        US markets from {FIRST_YEAR} to {LAST_YEAR}, in dollars, before inflation, tax and fees. Other countries, and the future, can be better or worse.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[760px] text-[13.5px]">
          <thead>
            <tr className="border-b border-[#111814]/15 dark:border-[#eef1ec]/15">
              <th className={`px-3 py-2.5 text-left font-semibold ${ink}`}>Mix</th>
              <th className={head}>Shares / bonds / gold / cash</th>
              <th className={head}>Average a year</th>
              <th className={head}>Worst year</th>
              <th className={head}>Lost over 1 year</th>
              <th className={head}>Over 5</th>
              <th className={head}>Over 10</th>
            </tr>
          </thead>
          <tbody className={muted}>
            {LEVELS.map((l, i) => {
              const h = LEVEL_HISTORY[i];
              return (
                <tr key={l.id} className={`border-b border-[#111814]/[0.07] last:border-0 dark:border-[#eef1ec]/[0.07] ${chosen === i ? "bg-[#047857]/[0.08] dark:bg-[#34d399]/[0.09]" : ""}`}>
                  <th scope="row" className={`whitespace-nowrap px-3 py-3 text-left font-semibold ${ink}`}>
                    {l.label}
                    {chosen === i && <span className="ml-2 text-[12px] font-semibold text-[#047857] dark:text-[#34d399]">this result</span>}
                  </th>
                  <td className="px-3 py-3 text-right font-mono-tech tabular-nums">{Object.values(l.mix).join(" / ")}</td>
                  <td className="px-3 py-3 text-right font-mono-tech tabular-nums">{h.average.toFixed(1)}%</td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-mono-tech tabular-nums">
                    −{Math.abs(h.worst).toFixed(0)}% ({h.worstYear})
                  </td>
                  {LOSSES[i].map((x, n) => (
                    <td key={n} className="px-3 py-3 text-right font-mono-tech tabular-nums">{percent(x)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className={`mt-3 text-[12.5px] leading-5 ${muted}`}>
        &ldquo;Lost&rdquo; is how often money ended below where it started, counting every stretch of that many years in a row, with the mix put back to its
        shares each year. Data: Aswath Damodaran, NYU Stern.
      </p>
    </div>
  );
}
