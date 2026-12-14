import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, X } from "lucide-react";
import { getFinancialProfile, computeFinancialHealth, saveFinancialProfile } from "@/engine/financialProfile";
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

  // The five numbers are edited right here in the card (no separate page).
  // After a save the card shows "Updated just now" and counts the score and
  // net worth from their old values to the new ones, so it's clear what
  // changed. /financial-profile still exists for old links; saving there
  // comes back here with the same effect.
  const location = useLocation();
  const navigate = useNavigate();
  const cardRef = useRef(null);
  const [editing, setEditing] = useState(false);
  const [justSaved, setJustSaved] = useState(() => location.state?.profileSaved ?? null);
  const [settled, setSettled] = useState(!justSaved);

  const scrollToCard = () => cardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });

  // Coming back from /financial-profile: drop the flag (so a reload doesn't
  // replay it) and bring the card on screen.
  useEffect(() => {
    if (!location.state?.profileSaved) return undefined;
    navigate(location.pathname, { replace: true, state: null });
    const go = () => cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    const t1 = setTimeout(go, 120);
    const t2 = setTimeout(go, 900);
    return () => [t1, t2].forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!justSaved) return undefined;
    const t = setTimeout(() => setSettled(true), 350);
    return () => clearTimeout(t);
  }, [justSaved]);

  const handleSave = (values) => {
    const before = computeFinancialHealth(profile);
    setSettled(false);
    setJustSaved({ score: before?.score ?? null, netWorth: before?.netWorth ?? null, at: Date.now() });
    saveFinancialProfile(values);
    setEditing(false);
    requestAnimationFrame(scrollToCard);
  };

  const openEditor = () => {
    setEditing(true);
    requestAnimationFrame(scrollToCard);
  };

  const showScore = settled ? health?.score ?? 0 : justSaved?.score ?? 0;
  const showNetWorth = settled ? health?.netWorth ?? 0 : justSaved?.netWorth ?? 0;
  const animatedScore = useAnimatedNumber(showScore, 900);
  const animatedNetWorth = useAnimatedNumber(showNetWorth, 900);

  if (editing) {
    return (
      <div ref={cardRef} id="your-status" className="h-full scroll-mt-28">
        <ProfileEditor profile={profile} onSave={handleSave} onCancel={() => setEditing(false)} />
      </div>
    );
  }
  if (!profile || !health) {
    return (
      <div ref={cardRef} id="your-status" className="h-full scroll-mt-28">
        <EmptyStatus onStart={openEditor} />
      </div>
    );
  }

  const before = justSaved?.score;
  const change =
    justSaved && before != null
      ? before === health.score
        ? "Score unchanged"
        : `Score ${Math.round(before)} → ${Math.round(health.score)}`
      : justSaved
        ? "Your first score"
        : null;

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
    <div
      ref={cardRef}
      id="your-status"
      className={`flex h-full scroll-mt-28 flex-col rounded-3xl bg-[#ffffff] p-6 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 transition-shadow duration-700 dark:bg-[#0f1714] dark:shadow-none sm:p-7 ${
        justSaved ? "status-saved ring-2 ring-[#047857] dark:ring-[#34d399]" : "ring-[#111814]/6 dark:ring-[#eef1ec]/10"
      }`}
    >
      {justSaved && (
        <div key={justSaved.at ?? 0} className="status-banner -mx-2 -mt-2 mb-4 flex items-center gap-2 rounded-2xl bg-[#047857]/10 px-3.5 py-2.5 text-[13px] font-semibold text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]">
          <CheckCircle2 size={16} />
          <span>Updated just now</span>
          <span className="ml-auto font-mono-tech text-[12px]">{change}</span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40">Your financial status</span>
        <button
          type="button"
          onClick={openEditor}
          className="rounded-full bg-[#111814]/[0.05] px-3 py-1.5 text-[12px] font-bold text-[#111814]/70 transition hover:bg-[#111814]/10 hover:text-[#111814] dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/70 dark:hover:text-[#eef1ec]"
        >
          Update
        </button>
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
function EmptyStatus({ onStart }) {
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
        <button
          type="button"
          onClick={onStart}
          className="inline-flex h-11 items-center rounded-full bg-[#047857] px-5 text-[13.5px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(4,120,87,0.9)] transition hover:-translate-y-px hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#0b1210]"
        >
          Set it up
        </button>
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

const FIELDS = [
  { key: "monthlyIncome", label: "Monthly income", hint: "take-home", placeholder: "80000" },
  { key: "monthlyExpenses", label: "Monthly expenses", placeholder: "50000" },
  { key: "totalAssets", label: "Total assets", hint: "savings, investments, property", placeholder: "1500000" },
  { key: "totalLiabilities", label: "Total debt", hint: "loans, credit cards", placeholder: "500000" },
  { key: "emergencyFundAmount", label: "Emergency fund", placeholder: "150000" },
];

// The five numbers, edited in place inside the card.
function ProfileEditor({ profile, onSave, onCancel }) {
  const [values, setValues] = useState(() => Object.fromEntries(FIELDS.map((f) => [f.key, profile?.[f.key] ?? ""])));
  const firstRef = useRef(null);
  useEffect(() => {
    firstRef.current?.focus({ preventScroll: true });
  }, []);

  const submit = (e) => {
    e.preventDefault();
    onSave(Object.fromEntries(FIELDS.map((f) => [f.key, Number(values[f.key]) || 0])));
  };

  return (
    <form
      onSubmit={submit}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
      className="status-edit flex h-full flex-col rounded-3xl bg-[#ffffff] p-6 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-2 ring-[#047857] dark:bg-[#0f1714] dark:shadow-none dark:ring-[#34d399] sm:p-7"
    >
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40">
          {profile ? "Update your numbers" : "Your five numbers"}
        </span>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel"
          className="grid h-8 w-8 place-items-center rounded-full bg-[#111814]/[0.05] text-[#111814]/60 transition hover:text-[#111814] dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/60 dark:hover:text-[#eef1ec]"
        >
          <X size={15} />
        </button>
      </div>
      <p className="mt-2 text-[13px] leading-6 text-[#111814]/55 dark:text-[#eef1ec]/50">Kept only in this browser, never sent anywhere.</p>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {FIELDS.map((f, i) => (
          <label
            key={f.key}
            className={`block rounded-2xl bg-[#f4f7f2] px-3.5 py-2.5 ring-1 ring-transparent transition focus-within:bg-[#ffffff] focus-within:ring-[#047857] dark:bg-[#ffffff]/[0.04] dark:focus-within:bg-transparent dark:focus-within:ring-[#34d399] ${
              i === FIELDS.length - 1 ? "sm:col-span-2" : ""
            }`}
          >
            <span className="text-[11.5px] font-semibold text-[#111814]/60 dark:text-[#eef1ec]/55">
              {f.label}
              {f.hint && <span className="font-normal text-[#111814]/40 dark:text-[#eef1ec]/35"> · {f.hint}</span>}
            </span>
            <input
              ref={i === 0 ? firstRef : undefined}
              type="number"
              inputMode="decimal"
              min="0"
              required
              value={values[f.key]}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
              placeholder={f.placeholder}
              className="font-mono-tech mt-0.5 block w-full bg-transparent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none text-[17px] font-semibold tabular-nums text-[#111814] outline-none placeholder:text-[#111814]/25 dark:text-[#eef1ec] dark:placeholder:text-[#eef1ec]/25"
            />
          </label>
        ))}
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <button
          type="submit"
          className="inline-flex h-11 items-center rounded-full bg-[#047857] px-6 text-[13.5px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(4,120,87,0.9)] transition hover:-translate-y-px hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#0b1210]"
        >
          {profile ? "Save and see my status" : "See my status"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center rounded-full px-5 text-[13.5px] font-bold text-[#111814] ring-1 ring-[#111814]/12 transition hover:ring-[#111814]/30 dark:text-[#eef1ec] dark:ring-[#eef1ec]/15"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
