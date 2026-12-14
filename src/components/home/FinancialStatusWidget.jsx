import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFinancialProfile, computeFinancialHealth } from "@/engine/financialProfile";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import ProgressRing from "@/components/ui/ProgressRing";
import useAnimatedNumber from "@/hooks/useAnimatedNumber";

function scoreTone(score) {
  if (score >= 70) return { color: "#047857", label: "Strong" };
  if (score >= 40) return { color: "#9a3412", label: "Fair" };
  return { color: "#9a3412", label: "Needs attention" };
}

export default function FinancialStatusWidget() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(v, currency, settings.compactNumbers);

  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const refresh = () => setProfile(getFinancialProfile());
    refresh();
    window.addEventListener("finaiw:financial-profile-updated", refresh);
    return () => window.removeEventListener("finaiw:financial-profile-updated", refresh);
  }, []);

  const health = computeFinancialHealth(profile);
  const animatedScore = useAnimatedNumber(health?.score ?? 0);
  const animatedNetWorth = useAnimatedNumber(health?.netWorth ?? 0);

  if (!profile || !health) return <EmptyStatus />;

  const tone = scoreTone(health.score);

  // Each bar shows progress toward a common rule of thumb (labelled), so it
  // means something rather than decorating.
  const metrics = [
    { label: "Net worth", value: fmt(animatedNetWorth) },
    { label: "Savings rate", value: `${health.savingsRate.toFixed(0)}%`, bar: health.savingsRate / 20, goal: "goal 20%+" },
    { label: "Debt-to-income", value: `${health.debtToIncome.toFixed(0)}%`, bar: 36 / Math.max(health.debtToIncome, 1), goal: "under 36%" },
    { label: "Emergency fund", value: `${health.emergencyMonths.toFixed(1)} mo`, bar: health.emergencyMonths / 6, goal: "goal 6 mo" },
  ];

  return (
    <div className="flex h-full flex-col rounded-3xl bg-[#ffffff] p-6 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10 sm:p-7">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40">Your financial status</span>
        <Link
          to="/financial-profile"
          className="rounded-full bg-[#111814]/[0.05] px-3 py-1.5 text-[12px] font-bold text-[#111814]/70 transition hover:bg-[#111814]/10 hover:text-[#111814] dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/70 dark:hover:text-[#eef1ec]"
        >
          Update
        </Link>
      </div>

      <div className="mt-5 flex items-center gap-6">
        <ProgressRing value={animatedScore} size={116} strokeWidth={10} color={tone.color} trackColor="rgba(120,140,130,0.16)">
          <div className="text-center">
            <span className="font-mono-tech text-[32px] font-semibold tabular-nums leading-none text-[#111814] dark:text-[#eef1ec]">
              {Math.round(animatedScore)}
            </span>
            <p className="mt-0.5 text-[10px] text-[#111814]/50 dark:text-[#eef1ec]/45">out of 100</p>
          </div>
        </ProgressRing>
        <div>
          <span
            className="inline-block rounded-full px-3 py-1 text-[13px] font-bold"
            style={{ color: tone.color, background: `${tone.color}1a` }}
          >
            {tone.label}
          </span>
          <p className="mt-2 max-w-[30ch] text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/55">
            Computed from your real income, expenses, assets and debt.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-2.5">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-2xl bg-[#f4f7f2] p-3.5 dark:bg-[#ffffff]/[0.04]">
            <p className="text-[11.5px] font-semibold text-[#111814]/55 dark:text-[#eef1ec]/50">{m.label}</p>
            <p className="font-mono-tech mt-1 text-[18px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">{m.value}</p>
            {m.bar !== undefined && (
              <>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10">
                  <div
                    className={`h-full rounded-full transition-[width] duration-700 ${m.bar >= 1 ? "bg-[#047857] dark:bg-[#34d399]" : "bg-[#d6a52a]"}`}
                    style={{ width: `${Math.max(6, Math.min(1, m.bar) * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-[10.5px] text-[#111814]/45 dark:text-[#eef1ec]/40">{m.goal}</p>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        <Link
          to="/goals"
          className="inline-flex h-11 items-center rounded-full bg-[#047857] px-5 text-[13.5px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(4,120,87,0.9)] transition hover:-translate-y-px hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#0b1210]"
        >
          View your goals
        </Link>
        <Link
          to="/financial-health-checkup"
          className="inline-flex h-11 items-center rounded-full px-5 text-[13.5px] font-bold text-[#111814] ring-1 ring-[#111814]/12 transition hover:ring-[#111814]/30 dark:text-[#eef1ec] dark:ring-[#eef1ec]/15"
        >
          Full checkup
        </Link>
      </div>
    </div>
  );
}

// Honest empty state — no fake score, no fake numbers, just a real path in.
function EmptyStatus() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-[#ffffff] p-6 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10 sm:p-7">
      <img
        src="/3d/nav-icon-target.webp"
        alt=""
        aria-hidden="true"
        width="140"
        height="140"
        loading="lazy"
        className="pointer-events-none absolute -right-3 top-10 h-32 w-32 drop-shadow-[0_12px_12px_rgba(10,40,30,0.25)] sm:h-36 sm:w-36"
      />
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40">Your financial status</span>
        <span className="rounded-full bg-[#111814]/[0.05] px-3 py-1 text-[11.5px] font-bold text-[#111814]/55 dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/50">
          Not set up
        </span>
      </div>

      <div className="relative mt-7 py-2 pr-28 sm:pr-36">
        <h3 className="font-display text-[24px] font-extrabold leading-tight tracking-[-0.015em] text-[#111814] dark:text-[#eef1ec]">
          See your real financial status
        </h3>
        <p className="mt-2 max-w-xs text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/55">
          Five numbers — income, expenses, assets, debt, emergency fund — for a genuine health score, not a guess.
        </p>
      </div>

      <ol className="mt-4 grid grid-cols-5 gap-1.5" aria-label="What you'll enter">
        {["Income", "Expenses", "Assets", "Debt", "Emergency fund"].map((x, i) => (
          <li key={x} className="rounded-xl bg-[#f4f7f2] px-2 py-2.5 text-center dark:bg-[#ffffff]/[0.04]">
            <span className="font-mono-tech block text-[11px] font-bold text-[#047857] dark:text-[#34d399]">{i + 1}</span>
            <span className="mt-0.5 block text-[11px] leading-tight text-[#111814]/65 dark:text-[#eef1ec]/60">{x}</span>
          </li>
        ))}
      </ol>

      <div className="mt-auto flex flex-wrap gap-2 pt-6">
        <Link
          to="/financial-profile"
          className="inline-flex h-11 items-center rounded-full bg-[#047857] px-5 text-[13.5px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(4,120,87,0.9)] transition hover:-translate-y-px hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#0b1210]"
        >
          Set it up
        </Link>
        <Link
          to="/goals"
          className="inline-flex h-11 items-center rounded-full px-5 text-[13.5px] font-bold text-[#111814] ring-1 ring-[#111814]/12 transition hover:ring-[#111814]/30 dark:text-[#eef1ec] dark:ring-[#eef1ec]/15"
        >
          My goals
        </Link>
      </div>
    </div>
  );
}
