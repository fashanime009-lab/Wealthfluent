import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Lock, Plus } from "lucide-react";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema } from "@/components/seo/schema";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";

import GoalCard from "@/components/goals/GoalCard";
import CreateGoalModal from "@/components/goals/CreateGoalModal";
import AddContributionModal from "@/components/goals/AddContributionModal";
import GoalDetailSheet from "@/components/goals/GoalDetailSheet";
import { GOAL_TEMPLATES, goalEmoji, goalStats, milestones, monthPlan, recentActivity, savingStreak } from "@/components/goals/goalMath";
import { ActivityCard, BackupCard, MonthPlan, StreakCard } from "@/components/goals/GoalPanels";
import { getPersonalGoals } from "@/services/personalGoals";
import { getTrips, TRIPS_EVENT } from "@/services/trips";
import PlansSwitcher from "@/components/goals/PlansSwitcher";
import TripsStrip from "@/components/goals/TripsStrip";

// Soonest problems first: past date, behind, then by target date.
const ORDER = { overdue: 0, behind: 1, ontrack: 2, new: 3, nodate: 4, done: 5 };

function Confetti() {
  const colors = ["#34d399", "#047857", "#f2c94c", "#d6a52a", "#eef1ec"];
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[150] overflow-hidden">
      {Array.from({ length: 48 }, (_, i) => (
        <span
          key={i}
          className="quest-confetti"
          style={{
            left: `${(i * 37) % 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${(i % 12) * 40}ms`,
            "--dx": `${((i * 53) % 120) - 60}px`,
            "--rot": `${(i * 97) % 720}deg`,
          }}
        />
      ))}
    </div>
  );
}

export default function GoalsPage() {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  const navigate = useNavigate();

  const [goals, setGoals] = useState([]);
  // /goals?new=1 (from the navbar menu) opens "New goal" straight away.
  const [createOpen, setCreateOpen] = useState(() => new URLSearchParams(window.location.search).get("new") === "1");
  const [template, setTemplate] = useState(null);
  const [editGoal, setEditGoal] = useState(null);
  const [addGoalId, setAddGoalId] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [returnToDetail, setReturnToDetail] = useState(null);
  const [toast, setToast] = useState(null);
  const [party, setParty] = useState(0);

  useEffect(() => {
    const refresh = () => setGoals(getPersonalGoals());
    refresh();
    window.addEventListener("finaiw:personal-goals-updated", refresh);
    return () => window.removeEventListener("finaiw:personal-goals-updated", refresh);
  }, []);

  // Goals saved for a trip open that trip.
  const [trips, setTrips] = useState([]);
  useEffect(() => {
    const refresh = () => setTrips(getTrips());
    refresh();
    window.addEventListener(TRIPS_EVENT, refresh);
    return () => window.removeEventListener(TRIPS_EVENT, refresh);
  }, []);
  const tripFor = (goal) => trips.find((t) => t.goalId === goal.id) || null;

  const [params, setParams] = useSearchParams();
  // Also when the link is followed while already on this page.
  useEffect(() => {
    if (params.get("new") !== "1") return;
    setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCreateOpen(true);
  }, [params, setParams]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!party) return undefined;
    const t = setTimeout(() => setParty(0), 2800);
    return () => clearTimeout(t);
  }, [party]);

  const withStats = useMemo(() => goals.map((g) => ({ goal: g, s: goalStats(g) })), [goals]);
  const active = withStats
    .filter((x) => x.s.status !== "done")
    .sort((a, b) => ORDER[a.s.status] - ORDER[b.s.status] || (a.goal.targetDate || "9").localeCompare(b.goal.targetDate || "9"));
  const completed = withStats.filter((x) => x.s.status === "done");

  const summary = useMemo(() => {
    const act = withStats.filter((x) => x.s.status !== "done");
    const saved = withStats.reduce((t, x) => t + x.s.saved, 0);
    const target = withStats.reduce((t, x) => t + x.s.target, 0);
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const thisMonth = goals
      .flatMap((g) => g.contributions || [])
      .filter((c) => new Date(c.date) >= monthStart && c.note !== "Starting amount")
      .reduce((t, c) => t + (Number(c.amount) || 0), 0);
    const need = act.reduce((t, x) => t + (x.s.status === "overdue" ? 0 : x.s.needPerMonth), 0);
    const dated = act.filter((x) => ["ontrack", "behind", "overdue"].includes(x.s.status));
    const onTrack = dated.filter((x) => x.s.status === "ontrack").length;
    return { saved, target, pct: target ? (saved / target) * 100 : 0, thisMonth, need, onTrack, dated: dated.length };
  }, [withStats, goals]);

  const plan = useMemo(() => monthPlan(goals), [goals]);
  const streak = useMemo(() => savingStreak(goals), [goals]);
  const badges = useMemo(() => milestones(goals, streak), [goals, streak]);
  const activity = useMemo(() => recentActivity(goals, 6), [goals]);
  const monthName = useMemo(() => new Date().toLocaleDateString(undefined, { month: "long" }), []);

  const detailGoal = goals.find((g) => g.id === detailId) || null;
  const addGoal = goals.find((g) => g.id === addGoalId) || null;

  const startGoal = (t = null) => {
    setTemplate(t);
    setEditGoal(null);
    setCreateOpen(true);
  };
  const openAdd = (goal, fromDetail = false) => {
    setReturnToDetail(fromDetail ? goal.id : null);
    setDetailId(null);
    setAddGoalId(goal.id);
  };
  const closeAdd = useCallback(() => {
    setAddGoalId(null);
    if (returnToDetail) setDetailId(returnToDetail);
    setReturnToDetail(null);
  }, [returnToDetail]);
  const openEdit = (goal) => {
    setDetailId(null);
    setReturnToDetail(goal.id);
    setTemplate(null);
    setEditGoal(goal);
    setCreateOpen(true);
  };
  const closeCreate = useCallback(() => {
    setCreateOpen(false);
    setEditGoal(null);
    if (returnToDetail) setDetailId(returnToDetail);
    setReturnToDetail(null);
  }, [returnToDetail]);
  const closeDetail = useCallback(() => setDetailId(null), []);

  const onAdded = (updated, before) => {
    if (!updated) return;
    const s = goalStats(updated);
    if (updated.completed && before.status !== "done") {
      setParty(Date.now());
      setToast(`${goalEmoji(updated)} You reached “${updated.title}”!`);
    } else {
      const diff = s.saved - before.saved;
      setToast(`${diff >= 0 ? "Added" : "Took out"} ${formatCurrency(Math.abs(diff), settings.currency)} · ${Math.floor(s.pct)}% of ${updated.title}`);
    }
  };

  const planAll = () => {
    navigate("/financial-goal-planner", {
      state: {
        importGoals: active.map(({ goal }) => ({
          id: goal.id,
          title: goal.title,
          targetAmount: goal.targetAmount,
          currentAmount: goal.currentAmount,
          targetDate: goal.targetDate,
        })),
      },
    });
  };

  const empty = goals.length === 0;

  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
      <Seo
        title="My Goals — Track Real Savings Progress"
        description="Set a real financial goal, log real contributions, and track your progress — nothing generated by a calculator, entirely yours."
        path="/goals"
        keywords="savings goal tracker, financial goal planner, goal tracking app"
        jsonLd={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Goals", path: "/goals" },
        ])}
        // No noindex here: robots.txt already disallows /goals, and a
        // page Google's crawler never fetches can't see a noindex meta
        // tag either — combining both is redundant, not safer.
      />

      <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:px-12">
        <PlansSwitcher />
        {/* header */}
        <div className="relative overflow-hidden rounded-[32px] bg-[radial-gradient(520px_320px_at_85%_10%,#0d5a40_0%,#052e22_70%)] px-6 py-9 text-[#eef1ec] sm:px-10 sm:py-12">
          <img
            src="/3d/nav-icon-target.webp"
            alt=""
            aria-hidden="true"
            width="160"
            height="160"
            className="goal-hero-3d pointer-events-none absolute -right-4 -top-2 h-28 w-28 opacity-90 drop-shadow-[0_20px_20px_rgba(0,0,0,0.35)] sm:right-8 sm:top-1/2 sm:h-44 sm:w-44 sm:-translate-y-1/2 sm:opacity-100"
          />
          <span className="inline-block rounded-full bg-[#34d399]/12 px-3 py-1 text-[12.5px] font-semibold text-[#34d399]">FINAIW Goals</span>
          <h1 className="font-display mt-4 max-w-[16ch] text-[34px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[48px]">
            {empty ? "Save for what matters." : "Your goals"}
          </h1>
          <p className="mt-3 max-w-[46ch] text-[15px] leading-7 text-[#eef1ec]/70">
            {empty
              ? "Name it, set a target and a date. Log money as you save, and see each month whether you're on track."
              : `${active.length} active${completed.length ? ` · ${completed.length} reached` : ""}. Log money as you save and keep each one on track.`}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => startGoal()}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#34d399] px-6 text-[14px] font-bold text-[#052e22] shadow-[0_12px_24px_-12px_rgba(52,211,153,0.9)] transition hover:-translate-y-px hover:bg-[#6ee7b7]"
            >
              <Plus size={17} /> New goal
            </button>
            <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#eef1ec]/55">
              <Lock size={13} /> Stored only on this device
            </span>
          </div>

          {!empty && (
            <div className="mt-9 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
              {[
                {
                  k: "Saved in total",
                  v: fmt(summary.saved),
                  sub: `of ${fmt(summary.target)}`,
                  bar: summary.pct,
                },
                { k: "Added this month", v: fmt(summary.thisMonth), sub: summary.thisMonth > 0 ? "nice going" : "nothing logged yet" },
                { k: "Needed each month", v: fmt(summary.need), sub: "for every dated goal" },
                {
                  k: "On track",
                  v: summary.dated ? `${summary.onTrack} of ${summary.dated}` : "—",
                  sub: summary.dated ? "goals with a date" : "add dates to check",
                },
              ].map((t) => (
                <div key={t.k} className="rounded-2xl bg-[#eef1ec]/[0.07] p-4 ring-1 ring-[#eef1ec]/10 backdrop-blur-sm">
                  <p className="text-[11.5px] font-semibold text-[#eef1ec]/55">{t.k}</p>
                  <p className="font-mono-tech mt-1 text-[20px] font-semibold tabular-nums text-[#eef1ec] sm:text-[22px]">{t.v}</p>
                  {t.bar != null && (
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eef1ec]/12">
                      <div className="goal-bar h-full rounded-full bg-[#34d399]" style={{ width: `${Math.min(100, t.bar)}%` }} />
                    </div>
                  )}
                  <p className="mt-1 text-[11.5px] text-[#eef1ec]/45">{t.sub}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {!empty && (
          <div className="mt-8 grid gap-5 lg:grid-cols-3 lg:grid-rows-[auto_auto_auto_1fr] lg:items-start">
            <div className="lg:col-start-3 lg:row-start-1">
              <MonthPlan plan={plan} monthName={monthName} onLogged={onAdded} />
            </div>
            <div className="space-y-8 lg:col-span-2 lg:col-start-1 lg:row-span-4 lg:row-start-1">
            {/* active goals */}
            {active.length > 0 && (
              <section>
                <h2 className="font-display text-[22px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">In progress</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {active.map(({ goal }, i) => (
                    <GoalCard key={goal.id} goal={goal} trip={tripFor(goal)} index={i} onAddMoney={(g) => openAdd(g)} onOpen={(g) => setDetailId(g.id)} />
                  ))}
                  <button
                    type="button"
                    onClick={() => startGoal()}
                    className="flex min-h-[110px] flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed sm:min-h-[220px] border-[#111814]/12 text-[#111814]/50 transition hover:border-[#047857]/50 hover:text-[#047857] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]/45 dark:hover:border-[#34d399]/50 dark:hover:text-[#34d399]"
                  >
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-[#111814]/[0.05] dark:bg-[#eef1ec]/8">
                      <Plus size={22} />
                    </span>
                    <span className="text-[14px] font-bold">Add another goal</span>
                  </button>
                </div>
              </section>
            )}

            {/* planner bridge */}
            {active.length >= 2 && (
              <section className="flex flex-col gap-4 rounded-3xl bg-[#ffffff] p-6 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10 sm:flex-row sm:items-center sm:p-7">
                <img src="/3d/nav-icon-scale.webp" alt="" aria-hidden="true" width="80" height="80" loading="lazy" className="h-16 w-16 flex-shrink-0 sm:h-20 sm:w-20" />
                <div className="flex-1">
                  <h2 className="font-display text-[18px] font-bold text-[#111814] dark:text-[#eef1ec]">
                    {active.length} goals, one monthly budget?
                  </h2>
                  <p className="mt-1 text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/55">
                    Send these goals to the Financial Goal Planner. It splits whatever you can save each month across them, weighted by
                    how important and how soon each one is.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={planAll}
                  className="inline-flex h-11 flex-shrink-0 items-center gap-2 self-start rounded-full bg-[#111814] px-5 text-[13.5px] font-bold text-white transition hover:-translate-y-px dark:bg-[#eef1ec] dark:text-[#0b1210] sm:self-center"
                >
                  Plan the split <ArrowRight size={16} />
                </button>
              </section>
            )}

            {/* reached */}
            {completed.length > 0 && (
              <section>
                <h2 className="font-display text-[22px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">Reached 🎉</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {completed.map(({ goal }, i) => (
                    <GoalCard key={goal.id} goal={goal} trip={tripFor(goal)} index={i} onAddMoney={(g) => openAdd(g)} onOpen={(g) => setDetailId(g.id)} />
                  ))}
                </div>
              </section>
            )}
            </div>
            <div className="lg:col-start-3 lg:row-start-2">
              <StreakCard streak={streak} badges={badges} />
            </div>
            <div className="lg:col-start-3 lg:row-start-3">
              <ActivityCard items={activity} onOpen={(g) => setDetailId(g.id)} />
            </div>
          </div>
        )}

        {!empty && (
          <div className="mt-12">
            <TripsStrip />
          </div>
        )}

        {/* templates */}
        <section className="mt-12">
          <h2 className="font-display text-[22px] font-extrabold tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
            {empty ? "Pick one to start" : "Ideas for your next goal"}
          </h2>
          {empty && <p className="mt-1 text-[14px] text-[#111814]/60 dark:text-[#eef1ec]/55">Or make your own with “New goal”.</p>}
          <div className={`mt-4 grid gap-3 ${empty ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-8"}`}>
            {GOAL_TEMPLATES.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => startGoal(t)}
                style={{ "--i": i }}
                className={`goal-card group rounded-3xl bg-[#ffffff] text-left shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 transition duration-300 hover:-translate-y-1 hover:ring-[#047857]/40 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10 dark:hover:ring-[#34d399]/40 ${
                  empty ? "p-5" : "p-3.5"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-12 group-hover:scale-125 ${empty ? "text-[34px]" : "text-[24px]"}`}
                >
                  {t.emoji}
                </span>
                <p className={`mt-2 font-bold text-[#111814] dark:text-[#eef1ec] ${empty ? "text-[15px]" : "text-[13px] leading-tight"}`}>{t.title}</p>
                {empty && <p className="mt-1 text-[12.5px] leading-5 text-[#111814]/55 dark:text-[#eef1ec]/50">{t.hint}</p>}
              </button>
            ))}
          </div>
        </section>

        {!empty && (
          <div className="mt-10">
            <BackupCard onMessage={setToast} />
          </div>
        )}

        {empty && (
          <section className="mt-12 grid gap-3 sm:grid-cols-3">
            {[
              ["1", "Set a goal", "A name, a target and a date. The page works out what it takes each month."],
              ["2", "Log what you save", "Each time money goes toward it, add it. Took some out? Log that too."],
              ["3", "Stay on track", "See your real pace against what's needed, and when you'll get there."],
            ].map(([n, h, p]) => (
              <div key={n} className="rounded-3xl p-5 ring-1 ring-[#111814]/8 dark:ring-[#eef1ec]/10">
                <span className="font-mono-tech grid h-8 w-8 place-items-center rounded-full bg-[#047857] text-[13px] font-semibold text-white dark:bg-[#34d399] dark:text-[#0b1210]">
                  {n}
                </span>
                <h3 className="mt-3 text-[15px] font-bold text-[#111814] dark:text-[#eef1ec]">{h}</h3>
                <p className="mt-1 text-[13.5px] leading-6 text-[#111814]/60 dark:text-[#eef1ec]/55">{p}</p>
              </div>
            ))}
          </section>
        )}

        {empty && (
          <div className="mt-12">
            <TripsStrip />
          </div>
        )}

        <p className="mt-12 text-center text-[13px] text-[#111814]/50 dark:text-[#eef1ec]/45">
          Need a number first? Try the <Link to="/goal-sip" className="font-semibold text-[#047857] underline-offset-4 hover:underline dark:text-[#34d399]">Goal SIP calculator</Link> or the{" "}
          <Link to="/financial-goal-planner" className="font-semibold text-[#047857] underline-offset-4 hover:underline dark:text-[#34d399]">Financial Goal Planner</Link>.
        </p>
      </div>

      {createOpen && <CreateGoalModal open onClose={closeCreate} template={template} goal={editGoal} />}
      {addGoal && <AddContributionModal key={addGoal.id} open goal={addGoal} onClose={closeAdd} onAdded={onAdded} />}
      <GoalDetailSheet key={detailId || "none"} goal={detailGoal} onClose={closeDetail} onAddMoney={(g) => openAdd(g, true)} onEdit={openEdit} />

      {party > 0 && <Confetti key={party} />}
      {toast && (
        <div
          role="status"
          className="goal-toast fixed bottom-6 left-1/2 z-[140] -translate-x-1/2 rounded-full bg-[#111814] px-5 py-3 text-[13.5px] font-semibold text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)] dark:bg-[#eef1ec] dark:text-[#0b1210]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
