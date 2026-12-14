import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { getTrips, TRIPS_EVENT } from "@/services/trips";
import { dateRange, statusText, tripStatus, tripSummary } from "@/components/trips/tripMath";

// Trips, shown inside Goals: the live ones as small cards that open the
// trip, or an invitation to plan one.
export default function TripsStrip() {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  const [trips, setTrips] = useState([]);
  useEffect(() => {
    const refresh = () => setTrips(getTrips());
    refresh();
    window.addEventListener(TRIPS_EVENT, refresh);
    return () => window.removeEventListener(TRIPS_EVENT, refresh);
  }, []);

  const rank = { now: 0, upcoming: 1, planning: 2, done: 3 };
  const shown = [...trips].sort((a, b) => rank[tripStatus(a)] - rank[tripStatus(b)] || (a.startDate || "").localeCompare(b.startDate || "")).slice(0, 3);

  if (!trips.length) {
    return (
      <section className="relative overflow-hidden rounded-3xl bg-[radial-gradient(420px_260px_at_90%_0%,#0d5a40_0%,#052e22_75%)] p-6 text-[#eef1ec] sm:p-8">
        <span aria-hidden="true" className="trip-emoji pointer-events-none absolute -right-2 -top-2 text-[90px] opacity-90 sm:right-8 sm:top-1/2 sm:-translate-y-1/2 sm:text-[110px]">
          🧳
        </span>
        <p className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#34d399]">Also in Goals · Trips</p>
        <h2 className="font-display mt-2 max-w-[22ch] pr-16 text-[24px] font-extrabold leading-tight tracking-[-0.01em]">Going somewhere? Plan it, track it, split it.</h2>
        <p className="mt-2 max-w-[52ch] text-[14px] leading-6 text-[#eef1ec]/70">
          A day-by-day plan, every expense in one place, a fair split with friends (even if one person paid for everything) and a trip report PDF at the end.
        </p>
        <Link to="/trips?new=1" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-[#34d399] px-5 text-[13.5px] font-bold text-[#052e22] transition hover:-translate-y-px hover:bg-[#6ee7b7]">
          <Plus size={16} /> Plan a trip
        </Link>
      </section>
    );
  }

  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-[22px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">🧳 Trips</h2>
        <Link to="/trips" className="inline-flex items-center gap-1 text-[13px] font-bold text-[#047857] hover:underline dark:text-[#34d399]">
          All trips <ArrowRight size={14} />
        </Link>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((t) => {
          const s = tripSummary(t);
          return (
            <Link
              key={t.id}
              to={`/trips?trip=${encodeURIComponent(t.id)}`}
              className="group rounded-3xl bg-[#ffffff] p-4 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 transition duration-300 hover:-translate-y-1 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10"
            >
              <div className="flex items-start justify-between">
                <span aria-hidden="true" className="text-[30px] leading-none transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110">
                  {t.emoji}
                </span>
                <span className="rounded-full bg-[#047857]/10 px-2 py-0.5 text-[11px] font-bold text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]">{statusText(t)}</span>
              </div>
              <p className="mt-3 truncate text-[14.5px] font-bold text-[#111814] dark:text-[#eef1ec]">{t.name}</p>
              <p className="truncate text-[12px] text-[#111814]/50 dark:text-[#eef1ec]/45">{dateRange(t)}</p>
              <p className="mt-2 font-mono-tech text-[15px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">
                {fmt(s.total)}
                {s.budget > 0 && <span className="text-[11.5px] font-normal text-[#111814]/45 dark:text-[#eef1ec]/40"> of {fmt(s.budget)}</span>}
              </p>
              {s.budget > 0 && (
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10">
                  <div className={`h-full rounded-full ${s.budgetPct > 100 ? "bg-[#ea580c]" : "bg-[#047857] dark:bg-[#34d399]"}`} style={{ width: `${Math.min(100, s.budgetPct)}%` }} />
                </div>
              )}
            </Link>
          );
        })}
        <Link
          to="/trips?new=1"
          className="flex min-h-[110px] flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-[#111814]/12 text-[#111814]/50 transition hover:border-[#047857]/50 hover:text-[#047857] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]/45 dark:hover:border-[#34d399]/50 dark:hover:text-[#34d399]"
        >
          <Plus size={20} />
          <span className="text-[13.5px] font-bold">New trip</span>
        </Link>
      </div>
    </section>
  );
}
