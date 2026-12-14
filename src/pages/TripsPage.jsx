import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Lock, Plus } from "lucide-react";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, faqSchema } from "@/components/seo/schema";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { getTrips, TRIPS_EVENT } from "@/services/trips";
import { dateRange, statusText, tripStatus, tripSummary } from "@/components/trips/tripMath";
import { Avatar, TripSheet } from "@/components/trips/TripSheets";
import TripView from "@/components/trips/TripView";
import PlansSwitcher from "@/components/goals/PlansSwitcher";

const FAQ = [
  {
    q: "How does FINAIW split a group trip?",
    a: "For each expense you pick who paid and who it was for: split equally among some or all of the group, or by exact amounts. FINAIW adds up what everyone paid and what their fair share is, then works out the fewest payments that settle everyone up.",
  },
  {
    q: "What if one person paid for everything?",
    a: "Log each bill with that person as the payer and split it among everyone. The Split tab then shows exactly how much each person owes them, usually one payment per person.",
  },
  {
    q: "What's in the trip report PDF?",
    a: "A designed, multi-page report: totals, per person and per day costs, a category chart, day-by-day spending, smart notes, who paid and who owes whom, your itinerary and the full list of expenses. It's made in your browser with “Save as PDF”, so the text stays sharp.",
  },
  {
    q: "Is my trip data uploaded anywhere?",
    a: "No. Trips are stored only in this browser. Nothing is sent to FINAIW or anyone else. The PDF and the copied summary are how you share it.",
  },
];

const FEATURES = [
  { emoji: "🗺️", title: "Plan every day", text: "Day-by-day itinerary with times, places, bookings and expected costs, checked off as you go." },
  { emoji: "🧾", title: "Log spending in seconds", text: "Type “cab to airport” and it files itself under Transport. See where the money went and how the budget is holding." },
  { emoji: "🤝", title: "Split it fairly", text: "Equal or exact splits, any subset of people. One tap shows the fewest payments to settle up." },
  { emoji: "📄", title: "A report worth sharing", text: "A clean multi-page PDF with charts, insights, balances and the itinerary, ready for the group chat." },
];

export default function TripsPage() {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  const [params, setParams] = useSearchParams();
  const openId = params.get("trip");

  const [trips, setTrips] = useState([]);
  // /trips?new=1 (from Goals or the navbar) opens "New trip" straight away.
  const [creating, setCreating] = useState(() => new URLSearchParams(window.location.search).get("new") === "1");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const refresh = () => setTrips(getTrips());
    refresh();
    window.addEventListener(TRIPS_EVENT, refresh);
    return () => window.removeEventListener(TRIPS_EVENT, refresh);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const open = trips.find((t) => t.id === openId) || null;

  // Also when the link is followed while already on this page.
  useEffect(() => {
    if (params.get("new") !== "1") return;
    setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCreating(true);
  }, [params, setParams]);
  const openTrip = (id) => {
    setParams(id ? { trip: id } : {});
    window.scrollTo({ top: 0 });
  };

  const sorted = useMemo(() => {
    const rank = { now: 0, upcoming: 1, planning: 2, done: 3 };
    return [...trips].sort((a, b) => rank[tripStatus(a)] - rank[tripStatus(b)] || (a.startDate || "").localeCompare(b.startDate || ""));
  }, [trips]);

  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
      <Seo
        title="Trip Planner & Expense Splitter — Plan, Track and Split Group Trips"
        description="Plan your trip day by day, log every expense, split costs fairly with friends (equal or exact), see who owes whom, and download a beautiful trip report PDF. Free, no sign-up."
        path="/trips"
        keywords="trip expense splitter, group trip planner, split travel expenses, travel budget tracker, who owes whom calculator"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Trips", path: "/trips" },
          ]),
          faqSchema(FAQ.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:px-12">
        {!open && <PlansSwitcher />}
        {open ? (
          <TripView key={open.id} trip={open} onBack={() => openTrip(null)} onToast={setToast} />
        ) : (
          <>
            <div className="relative overflow-hidden rounded-[32px] bg-[radial-gradient(520px_320px_at_85%_10%,#0d5a40_0%,#052e22_70%)] px-6 py-9 text-[#eef1ec] sm:px-10 sm:py-12">
              <div aria-hidden="true" className="pointer-events-none absolute -right-4 top-2 text-[96px] sm:right-10 sm:top-1/2 sm:-translate-y-1/2 sm:text-[150px]">
                <span className="trip-emoji inline-block">🧳</span>
              </div>
              <span className="inline-block rounded-full bg-[#34d399]/12 px-3 py-1 text-[12.5px] font-semibold text-[#34d399]">FINAIW Trips</span>
              <h1 className="font-display mt-4 max-w-[17ch] pr-16 text-[34px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[48px]">
                {trips.length ? "Your trips" : "Plan it, track it, split it."}
              </h1>
              <p className="mt-3 max-w-[50ch] text-[15px] leading-7 text-[#eef1ec]/70">
                {trips.length
                  ? "Open a trip to log spending, settle up with the group, plan each day, or make the trip report."
                  : "A trip planner, budget tracker and bill splitter in one. Works for solo trips and groups, including when one person paid for everything."}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCreating(true)}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#34d399] px-6 text-[14px] font-bold text-[#052e22] shadow-[0_12px_24px_-12px_rgba(52,211,153,0.9)] transition hover:-translate-y-px hover:bg-[#6ee7b7]"
                >
                  <Plus size={17} /> New trip
                </button>
                <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#eef1ec]/55">
                  <Lock size={13} /> Free, no sign-up, stays on this device
                </span>
              </div>
            </div>

            {trips.length > 0 && (
              <section className="mt-10">
                <h2 className="font-display text-[22px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">Trips</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {sorted.map((t, i) => {
                    const s = tripSummary(t);
                    const st = tripStatus(t);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openTrip(t.id)}
                        style={{ "--i": i }}
                        className="goal-card group flex flex-col rounded-3xl bg-[#ffffff] p-5 text-left shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 transition duration-300 hover:-translate-y-1 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10 sm:p-6"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span aria-hidden="true" className="text-[40px] leading-none transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-12 group-hover:scale-110">
                            {t.emoji}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${
                              st === "now" ? "bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]" : st === "done" ? "bg-[#111814]/[0.06] text-[#111814]/55 dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/50" : "bg-[#047857]/10 text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]"
                            }`}
                          >
                            {statusText(t)}
                          </span>
                        </div>
                        <h3 className="mt-4 text-[17px] font-bold text-[#111814] dark:text-[#eef1ec]">{t.name}</h3>
                        <p className="mt-0.5 text-[12.5px] text-[#111814]/50 dark:text-[#eef1ec]/45">
                          {t.destination ? `${t.destination} · ` : ""}
                          {dateRange(t)}
                        </p>
                        <div className="mt-4 flex items-baseline justify-between">
                          <span className="font-mono-tech text-[22px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">{fmt(s.total)}</span>
                          {s.budget > 0 && <span className="font-mono-tech text-[12px] text-[#111814]/45 dark:text-[#eef1ec]/40">of {fmt(s.budget)}</span>}
                        </div>
                        {s.budget > 0 && (
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10">
                            <div className={`goal-bar h-full rounded-full ${s.budgetPct > 100 ? "bg-[#ea580c]" : "bg-[#047857] dark:bg-[#34d399]"}`} style={{ width: `${Math.min(100, s.budgetPct)}%` }} />
                          </div>
                        )}
                        <div className="mt-4 flex items-center justify-between">
                          <div className="flex -space-x-1.5">
                            {t.people.slice(0, 6).map((p) => (
                              <Avatar key={p.id} person={p} size={26} />
                            ))}
                          </div>
                          {t.people.length > 1 && (
                            <span className="text-[12px] font-semibold text-[#111814]/50 dark:text-[#eef1ec]/45">
                              {s.settlements.length ? `${s.settlements.length} to settle` : s.count ? "settled ✓" : `${t.people.length} people`}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="flex min-h-[110px] flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-[#111814]/12 text-[#111814]/50 transition hover:border-[#047857]/50 hover:text-[#047857] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]/45 dark:hover:border-[#34d399]/50 dark:hover:text-[#34d399] sm:min-h-[240px]"
                  >
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-[#111814]/[0.05] dark:bg-[#eef1ec]/8">
                      <Plus size={22} />
                    </span>
                    <span className="text-[14px] font-bold">Plan another trip</span>
                  </button>
                </div>
              </section>
            )}

            <section className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f, i) => (
                <div key={f.title} style={{ "--i": i }} className="goal-card rounded-3xl bg-[#ffffff] p-5 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10">
                  <span aria-hidden="true" className="text-[32px]">
                    {f.emoji}
                  </span>
                  <h2 className="mt-2 text-[15.5px] font-bold text-[#111814] dark:text-[#eef1ec]">{f.title}</h2>
                  <p className="mt-1 text-[13px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/55">{f.text}</p>
                </div>
              ))}
            </section>

            <section className="mt-14 max-w-3xl">
              <h2 className="font-display text-[22px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">Questions</h2>
              <div className="mt-4 space-y-2">
                {FAQ.map((f) => (
                  <details key={f.q} className="group rounded-2xl bg-[#ffffff] px-5 py-4 ring-1 ring-[#111814]/6 dark:bg-[#0f1714] dark:ring-[#eef1ec]/10">
                    <summary className="cursor-pointer list-none text-[14.5px] font-bold text-[#111814] marker:hidden dark:text-[#eef1ec]">
                      <span className="mr-2 inline-block text-[#047857] transition group-open:rotate-45 dark:text-[#34d399]">+</span>
                      {f.q}
                    </summary>
                    <p className="mt-2 text-[13.5px] leading-6 text-[#111814]/65 dark:text-[#eef1ec]/60">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <p className="mt-12 text-center text-[13px] text-[#111814]/50 dark:text-[#eef1ec]/45">
              Saving up for a trip? Open it and tap “Save for this trip” to track it in <Link to="/goals" className="font-semibold text-[#047857] underline-offset-4 hover:underline dark:text-[#34d399]">Goals</Link>.
            </p>
          </>
        )}
      </div>

      {creating && <TripSheet onClose={() => setCreating(false)} onCreated={(t) => openTrip(t.id)} />}
      {toast && (
        <div role="status" className="goal-toast fixed bottom-6 left-1/2 z-[140] -translate-x-1/2 rounded-full bg-[#111814] px-5 py-3 text-[13.5px] font-semibold text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] dark:bg-[#eef1ec] dark:text-[#0b1210]">
          {toast}
        </div>
      )}
    </div>
  );
}
