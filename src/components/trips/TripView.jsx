import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Copy, FileText, Pencil, Plus, Share2, Target, Trash2 } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { deleteExpense, deleteTrip, recordSettlement, togglePlanItem, updateTrip } from "@/services/trips";
import { createPersonalGoal, getPersonalGoals } from "@/services/personalGoals";
import { CAT, dateRange, dayList, insights, sharesOf, statusText, tripStatus, tripSummary } from "./tripMath";
import { Avatar, ExpenseSheet, PlanItemSheet, TripSheet } from "./TripSheets";
import TripReport from "./TripReport";

const TRIPS_URL = "https://www.finaiw.com/trips";

const card =
  "rounded-3xl bg-[#ffffff] p-5 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10 sm:p-6";
const head = "text-[12px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40";
const pillBtn =
  "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold transition hover:-translate-y-px";

export default function TripView({ trip, onBack, onToast }) {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  const fmtFull = (v) => formatCurrency(v, settings.currency);
  const s = useMemo(() => tripSummary(trip), [trip]);
  const nameOf = (id) => trip.people.find((p) => p.id === id)?.name ?? "Someone";
  const personOf = (id) => trip.people.find((p) => p.id === id) ?? { name: "?", color: "#94a3b8" };
  const tips = insights(trip, s, fmtFull, nameOf);
  const group = trip.people.length > 1;

  const [tab, setTab] = useState("spending");
  const [sheet, setSheet] = useState(null); // {type, data}
  const [report, setReport] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const goals = getPersonalGoals();
  const goal = trip.goalId ? goals.find((g) => g.id === trip.goalId) : null;

  const linkGoal = () => {
    const g = createPersonalGoal({
      title: trip.name,
      emoji: trip.emoji,
      category: "purchase",
      targetAmount: trip.budget,
      targetDate: trip.startDate,
    });
    updateTrip(trip.id, { goalId: g.id });
    onToast("Goal created. Log savings for it on the Goals page.");
  };

  const canShare = typeof navigator !== "undefined" && !!navigator.share && window.matchMedia?.("(pointer: coarse)").matches;
  const shareText = () => {
    const lines = [`${trip.emoji} ${trip.name}${trip.destination ? ` · ${trip.destination}` : ""}`, dateRange(trip), "", `Total spent: ${fmtFull(s.total)}`];
    if (group) {
      lines.push(`Per person: ${fmtFull(s.perPerson)}`, "");
      if (s.settlements.length) {
        lines.push("To settle up:");
        s.settlements.forEach((t) => lines.push(`• ${nameOf(t.from)} pays ${nameOf(t.to)} ${fmtFull(t.amount)}`));
      } else lines.push("Everyone is settled up ✅");
    }
    lines.push("", "Planned and split with FINAIW Trips, free:", TRIPS_URL);
    const text = lines.join("\n");
    // Phones: the share sheet (WhatsApp, Messages...). Elsewhere: copy.
    if (canShare) {
      navigator.share({ title: trip.name, text }).catch(() => {});
      return;
    }
    navigator.clipboard?.writeText(text).then(
      () => onToast("Summary copied. Paste it in your group chat."),
      () => onToast("Couldn't copy on this browser")
    );
  };

  // expenses grouped by date, newest first
  const grouped = useMemo(() => {
    const m = {};
    trip.expenses
      .filter((e) => !e.settlement)
      .forEach((e) => {
        const d = e.date || "undated";
        (m[d] ||= []).push(e);
      });
    return Object.entries(m).sort((a, b) => b[0].localeCompare(a[0]));
  }, [trip.expenses]);

  const days = dayList(trip);
  const planByDay = useMemo(() => {
    const m = {};
    trip.plan.forEach((it) => (m[it.date || "unscheduled"] ||= []).push(it));
    Object.values(m).forEach((arr) => arr.sort((a, b) => (a.time || "99").localeCompare(b.time || "99")));
    return m;
  }, [trip.plan]);
  const plannedCost = trip.plan.reduce((t, it) => t + (Number(it.cost) || 0), 0);
  const maxDay = Math.max(1, ...s.byDay.map((d) => d.total));

  return (
    <div>
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#111814]/60 transition hover:text-[#111814] dark:text-[#eef1ec]/55 dark:hover:text-[#eef1ec]">
        <ArrowLeft size={16} /> All trips
      </button>

      {/* header */}
      <div className="relative mt-4 overflow-hidden rounded-[32px] bg-[radial-gradient(520px_320px_at_85%_10%,#0d5a40_0%,#052e22_70%)] px-6 py-8 text-[#eef1ec] sm:px-9 sm:py-10">
        <span aria-hidden="true" className="trip-emoji pointer-events-none absolute -right-2 -top-3 text-[110px] opacity-90 sm:right-8 sm:top-6 sm:text-[140px]">
          {trip.emoji}
        </span>
        <span className="inline-block rounded-full bg-[#34d399]/12 px-3 py-1 text-[12.5px] font-semibold text-[#34d399]">{statusText(trip)}</span>
        <h1 className="font-display mt-3 max-w-[18ch] pr-24 text-[32px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[44px]">{trip.name}</h1>
        <p className="mt-2 text-[14.5px] text-[#eef1ec]/70">
          {trip.destination ? `${trip.destination} · ` : ""}
          {dateRange(trip)}
          {s.nDays ? ` · ${s.nDays} day${s.nDays === 1 ? "" : "s"}` : ""}
        </p>
        <div className="mt-4 flex items-center">
          <div className="flex -space-x-2">
            {trip.people.map((p) => (
              <Avatar key={p.id} person={p} size={32} />
            ))}
          </div>
          <span className="ml-3 text-[13px] text-[#eef1ec]/65">{trip.people.map((p) => p.name).join(", ")}</span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {[
            { k: "Spent", v: fmt(s.total), sub: `${s.count} expense${s.count === 1 ? "" : "s"}` },
            { k: group ? "Per person" : "Per day", v: group ? fmt(s.perPerson) : s.perDay != null ? fmt(s.perDay) : "—", sub: group ? "fair share" : "average" },
            group ? { k: "Per day", v: s.perDay != null ? fmt(s.perDay) : "—", sub: "for the group" } : { k: "Biggest cost", v: s.byCat[0] ? `${s.byCat[0].emoji} ${s.byCat[0].label}` : "—", sub: s.byCat[0] ? fmt(s.byCat[0].total) : "nothing yet" },
            s.budget
              ? { k: "Budget left", v: fmt(Math.max(0, s.budget - s.total)), sub: `${Math.round(s.budgetPct)}% of ${fmt(s.budget)} used`, bar: s.budgetPct }
              : { k: "Budget", v: "Not set", sub: "add one to track it" },
          ].map((t) => (
            <div key={t.k} className="rounded-2xl bg-[#eef1ec]/[0.07] p-4 ring-1 ring-[#eef1ec]/10">
              <p className="text-[11.5px] font-semibold text-[#eef1ec]/55">{t.k}</p>
              <p className="font-mono-tech mt-1 truncate text-[20px] font-semibold tabular-nums">{t.v}</p>
              {t.bar != null && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eef1ec]/12">
                  <div className={`goal-bar h-full rounded-full ${t.bar > 100 ? "bg-[#fb923c]" : "bg-[#34d399]"}`} style={{ width: `${Math.min(100, t.bar)}%` }} />
                </div>
              )}
              <p className="mt-1 text-[11.5px] text-[#eef1ec]/45">{t.sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={() => setSheet({ type: "expense" })} className={`${pillBtn} bg-[#34d399] text-[#052e22] hover:bg-[#6ee7b7]`}>
            <Plus size={16} /> Add expense
          </button>
          <button type="button" onClick={() => setReport(true)} className={`${pillBtn} bg-[#eef1ec] text-[#052e22]`}>
            <FileText size={15} /> Trip report PDF
          </button>
          <button type="button" onClick={shareText} className={`${pillBtn} text-[#eef1ec] ring-1 ring-[#eef1ec]/25 hover:ring-[#eef1ec]/50`}>
            {canShare ? <Share2 size={15} /> : <Copy size={15} />} {canShare ? "Share summary" : "Copy summary"}
          </button>
          <button type="button" onClick={() => setSheet({ type: "trip" })} className={`${pillBtn} text-[#eef1ec] ring-1 ring-[#eef1ec]/25 hover:ring-[#eef1ec]/50`}>
            <Pencil size={14} /> Edit
          </button>
        </div>
      </div>

      {/* goal link */}
      {s.budget > 0 && (goal ? tripStatus(trip) !== "done" : ["upcoming", "planning"].includes(tripStatus(trip))) && (
        <div className={`${card} mt-4 flex flex-wrap items-center gap-4`}>
          <Target size={22} className="text-[#047857] dark:text-[#34d399]" />
          {goal ? (
            <>
              <div className="min-w-[200px] flex-1">
                <p className="text-[13.5px] font-bold text-[#111814] dark:text-[#eef1ec]">
                  Saved {fmt(goal.currentAmount)} of {fmt(goal.targetAmount)} for this trip
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10">
                  <div className="goal-bar h-full rounded-full bg-[#047857] dark:bg-[#34d399]" style={{ width: `${Math.min(100, (goal.currentAmount / Math.max(1, goal.targetAmount)) * 100)}%` }} />
                </div>
              </div>
              <Link to="/goals" className="text-[13px] font-bold text-[#047857] hover:underline dark:text-[#34d399]">
                Open in Goals →
              </Link>
            </>
          ) : (
            <>
              <p className="min-w-[200px] flex-1 text-[13.5px] text-[#111814]/65 dark:text-[#eef1ec]/60">
                Turn the {fmtFull(s.budget)} budget into a savings goal{trip.startDate ? `, due ${dateRange({ startDate: trip.startDate })}` : ""}, and track it in Goals.
              </p>
              <button type="button" onClick={linkGoal} className={`${pillBtn} bg-[#111814] text-white dark:bg-[#eef1ec] dark:text-[#0b1210]`}>
                Save for this trip
              </button>
            </>
          )}
        </div>
      )}

      {/* tabs */}
      <div role="tablist" className="sticky top-20 z-10 mt-6 flex w-fit gap-1 rounded-full bg-[#ffffff]/90 p-1 shadow-sm ring-1 ring-[#111814]/8 backdrop-blur dark:bg-[#0f1714]/90 dark:ring-[#eef1ec]/10">
        {[
          ["spending", "Spending"],
          ["split", group ? "Split & settle" : "Split"],
          ["plan", `Plan${trip.plan.length ? ` · ${trip.plan.length}` : ""}`],
        ].map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            type="button"
            onClick={() => setTab(id)}
            className={`h-9 rounded-full px-4 text-[13px] font-bold transition ${tab === id ? "bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]" : "text-[#111814]/60 hover:text-[#111814] dark:text-[#eef1ec]/55"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "spending" && (
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-start [&>*]:min-w-0">
          <div className="space-y-5 lg:col-span-2">
            {grouped.length === 0 ? (
              <div className={`${card} text-center`}>
                <p className="text-[40px]">🧾</p>
                <h2 className="font-display mt-2 text-[20px] font-bold text-[#111814] dark:text-[#eef1ec]">No expenses yet</h2>
                <p className="mx-auto mt-1 max-w-sm text-[13.5px] leading-6 text-[#111814]/55 dark:text-[#eef1ec]/50">
                  Add each spend as it happens: tickets, hotel, food. FINAIW sorts it into categories and works out who owes whom.
                </p>
                <button type="button" onClick={() => setSheet({ type: "expense" })} className={`${pillBtn} mt-5 bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]`}>
                  <Plus size={16} /> Add the first expense
                </button>
              </div>
            ) : (
              grouped.map(([d, list]) => (
                <section key={d} className={card}>
                  <div className="flex items-baseline justify-between">
                    <h2 className={head}>
                      {d === "undated" ? "No date" : new Date(d).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "short" })}
                    </h2>
                    <span className="font-mono-tech text-[12.5px] tabular-nums text-[#111814]/55 dark:text-[#eef1ec]/50">{fmtFull(list.reduce((t, e) => t + e.amount, 0))}</span>
                  </div>
                  <ul className="mt-2 divide-y divide-[#111814]/6 dark:divide-[#eef1ec]/8">
                    {list.map((e) => {
                      const c = CAT[e.category] || CAT.other;
                      const sh = Object.keys(sharesOf(e, trip.people));
                      return (
                        <li key={e.id}>
                          <button type="button" onClick={() => setSheet({ type: "expense", data: e })} className="flex w-full items-center gap-3 py-3 text-left">
                            <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-2xl text-[19px]" style={{ background: `${c.color}1a` }}>
                              {c.emoji}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[14px] font-bold text-[#111814] dark:text-[#eef1ec]">{e.title}</span>
                              <span className="block truncate text-[12px] text-[#111814]/50 dark:text-[#eef1ec]/45">
                                {group
                                  ? `${nameOf(e.paidBy)} paid · ${e.splitMode === "exact" ? "custom split" : sh.length === trip.people.length ? "split by all" : `split by ${sh.map(nameOf).join(", ")}`}`
                                  : c.label}
                              </span>
                            </span>
                            {group && <Avatar person={personOf(e.paidBy)} size={24} />}
                            <span className="font-mono-tech text-[14.5px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">{fmtFull(e.amount)}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))
            )}
          </div>

          <div className="space-y-5">
            <section className={card}>
              <h2 className={head}>Where it went</h2>
              {s.total > 0 ? (
                <>
                  <div className="mt-3 flex h-3 overflow-hidden rounded-full">
                    {s.byCat.map((c) => (
                      <span key={c.id} style={{ width: `${(c.total / s.total) * 100}%`, background: c.color }} title={c.label} />
                    ))}
                  </div>
                  <ul className="mt-4 space-y-2">
                    {s.byCat.map((c) => (
                      <li key={c.id} className="flex items-center gap-2 text-[13px]">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                        <span className="flex-1 text-[#111814]/75 dark:text-[#eef1ec]/70">
                          {c.emoji} {c.label}
                        </span>
                        <span className="font-mono-tech tabular-nums text-[#111814] dark:text-[#eef1ec]">{fmt(c.total)}</span>
                        <span className="w-9 text-right text-[11.5px] text-[#111814]/45 dark:text-[#eef1ec]/40">{Math.round((c.total / s.total) * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-2 text-[13px] text-[#111814]/50 dark:text-[#eef1ec]/45">Categories appear as you add expenses.</p>
              )}
            </section>

            {s.byDay.length > 1 && s.total > 0 && (
              <section className={card}>
                <h2 className={head}>Day by day</h2>
                <div className="mt-4 flex h-28 items-end gap-1">
                  {s.byDay.map((d, i) => (
                    <div key={d.date} className="group/bar relative flex h-full flex-1 flex-col justify-end" title={`${d.date}: ${fmtFull(d.total)}`}>
                      <div className="goal-bar rounded-t-md bg-[#047857] dark:bg-[#34d399]" style={{ height: `${Math.max(d.total ? 4 : 0, (d.total / maxDay) * 100)}%`, transformOrigin: "bottom" }} />
                      {s.byDay.length <= 14 && <span className="mt-1 text-center text-[10px] text-[#111814]/40 dark:text-[#eef1ec]/35">{i + 1}</span>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {tips.length > 0 && (
              <section className={card}>
                <h2 className={head}>Smart notes</h2>
                <ul className="mt-3 space-y-2.5">
                  {tips.map((t, i) => (
                    <li key={i} className="flex gap-2.5 text-[13.5px] leading-6 text-[#111814]/75 dark:text-[#eef1ec]/70">
                      <span aria-hidden="true">{t.emoji}</span>
                      <span>{t.text}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}

      {tab === "split" && (
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-start [&>*]:min-w-0">
          {!group ? (
            <div className={`${card} lg:col-span-3`}>
              <p className="text-[40px]">👥</p>
              <h2 className="font-display mt-2 text-[20px] font-bold text-[#111814] dark:text-[#eef1ec]">Travelling with others?</h2>
              <p className="mt-1 max-w-md text-[13.5px] leading-6 text-[#111814]/55 dark:text-[#eef1ec]/50">
                Add the people on this trip. Then for each expense pick who paid and who it's for, and FINAIW works out the fewest payments to settle everyone up.
              </p>
              <button type="button" onClick={() => setSheet({ type: "trip" })} className={`${pillBtn} mt-5 bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]`}>
                <Plus size={16} /> Add people
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3 lg:col-span-2">
                {trip.people.map((p) => {
                  const b = s.balance[p.id];
                  return (
                    <div key={p.id} className={`${card} flex items-center gap-4`}>
                      <Avatar person={p} size={44} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-bold text-[#111814] dark:text-[#eef1ec]">{p.name}</p>
                        <p className="text-[12.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">
                          paid <span className="font-mono-tech">{fmtFull(s.paid[p.id])}</span> · share <span className="font-mono-tech">{fmtFull(s.share[p.id])}</span>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`font-mono-tech text-[17px] font-semibold tabular-nums ${b > 0.5 ? "text-[#047857] dark:text-[#34d399]" : b < -0.5 ? "text-[#9a3412] dark:text-[#fb923c]" : "text-[#111814]/50 dark:text-[#eef1ec]/45"}`}>
                          {Math.abs(b) < 0.5 ? "—" : `${b > 0 ? "+" : "−"}${fmtFull(Math.abs(b))}`}
                        </p>
                        <p className="text-[11.5px] text-[#111814]/45 dark:text-[#eef1ec]/40">{b > 0.5 ? "gets back" : b < -0.5 ? "owes" : "settled"}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <section className={`${card} lg:sticky lg:top-36`}>
                <h2 className={head}>Settle up</h2>
                {s.settlements.length === 0 ? (
                  <p className="mt-3 text-[14px] font-semibold text-[#047857] dark:text-[#34d399]">{s.count ? "Everyone is settled up ✅" : "Add expenses to see who owes whom."}</p>
                ) : (
                  <>
                    <p className="mt-1 text-[12.5px] text-[#111814]/50 dark:text-[#eef1ec]/45">
                      {s.settlements.length} payment{s.settlements.length === 1 ? "" : "s"} settles everyone.
                    </p>
                    <ul className="mt-3 space-y-2">
                      {s.settlements.map((t) => (
                        <li key={`${t.from}-${t.to}`} className="rounded-2xl bg-[#f4f7f2] p-3 dark:bg-[#ffffff]/[0.04]">
                          <div className="flex items-center gap-2">
                            <Avatar person={personOf(t.from)} size={26} />
                            <span className="text-[13px] font-semibold text-[#111814] dark:text-[#eef1ec]">{nameOf(t.from)}</span>
                            <span className="text-[#111814]/35 dark:text-[#eef1ec]/35">→</span>
                            <Avatar person={personOf(t.to)} size={26} />
                            <span className="text-[13px] font-semibold text-[#111814] dark:text-[#eef1ec]">{nameOf(t.to)}</span>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <span className="font-mono-tech text-[18px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">{fmtFull(t.amount)}</span>
                            <button
                              type="button"
                              onClick={() => {
                                recordSettlement(trip.id, t);
                                onToast(`${nameOf(t.from)} paid ${nameOf(t.to)} ${fmtFull(t.amount)} ✓`);
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-full bg-[#047857] px-3 text-[12px] font-bold text-white dark:bg-[#34d399] dark:text-[#0b1210]"
                            >
                              <Check size={13} strokeWidth={3} /> Mark paid
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {s.settled.length > 0 && (
                  <>
                    <h3 className={`${head} mt-5`}>Already paid</h3>
                    <ul className="mt-2 space-y-1">
                      {s.settled.map((x) => (
                        <li key={x.id} className="flex items-center justify-between text-[12.5px] text-[#111814]/60 dark:text-[#eef1ec]/55">
                          <span>
                            {nameOf(x.paidBy)} → {nameOf(x.to)}
                          </span>
                          <span className="flex items-center gap-2">
                            <span className="font-mono-tech">{fmtFull(x.amount)}</span>
                            <button type="button" aria-label="Undo this payment" onClick={() => setSheet({ type: "undoSettle", data: x })} className="text-[#111814]/35 hover:text-[#9a3412] dark:text-[#eef1ec]/35">
                              <Trash2 size={13} />
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            </>
          )}
        </div>
      )}

      {tab === "plan" && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13.5px] text-[#111814]/60 dark:text-[#eef1ec]/55">
              {trip.plan.length ? (
                <>
                  {trip.plan.filter((x) => x.done).length} of {trip.plan.length} done · planned costs{" "}
                  <span className="font-mono-tech font-semibold text-[#111814] dark:text-[#eef1ec]">{fmtFull(plannedCost)}</span>
                  {s.budget ? ` (${Math.round((plannedCost / s.budget) * 100)}% of budget)` : ""}
                </>
              ) : (
                "Plan each day: places, times, bookings and what they'll cost."
              )}
            </p>
            <button type="button" onClick={() => setSheet({ type: "plan" })} className={`${pillBtn} bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]`}>
              <Plus size={16} /> Add to plan
            </button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(days.length ? days : Object.keys(planByDay).filter((d) => d !== "unscheduled").sort()).map((d, i) => (
              <section key={d} className={card}>
                <div className="flex items-baseline justify-between">
                  <h2 className="font-display text-[17px] font-bold text-[#111814] dark:text-[#eef1ec]">
                    Day {i + 1}{" "}
                    <span className="text-[13px] font-semibold text-[#111814]/45 dark:text-[#eef1ec]/40">
                      {new Date(d).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
                    </span>
                  </h2>
                  <button type="button" onClick={() => setSheet({ type: "plan", day: d })} aria-label={`Add to day ${i + 1}`} className="grid h-8 w-8 place-items-center rounded-full bg-[#111814]/[0.05] text-[#111814]/60 hover:text-[#047857] dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/60">
                    <Plus size={15} />
                  </button>
                </div>
                <PlanList items={planByDay[d]} trip={trip} fmt={fmtFull} onEdit={(it) => setSheet({ type: "plan", data: it })} />
              </section>
            ))}
            {planByDay.unscheduled?.length > 0 && (
              <section className={card}>
                <h2 className="font-display text-[17px] font-bold text-[#111814] dark:text-[#eef1ec]">Any day</h2>
                <PlanList items={planByDay.unscheduled} trip={trip} fmt={fmtFull} onEdit={(it) => setSheet({ type: "plan", data: it })} />
              </section>
            )}
          </div>
          {!days.length && !trip.plan.length && (
            <p className="mt-4 text-[13px] text-[#111814]/50 dark:text-[#eef1ec]/45">Tip: add trip dates (Edit) to get a day-by-day planner.</p>
          )}
        </div>
      )}

      <div className="mt-12 border-t border-[#111814]/8 pt-5 dark:border-[#eef1ec]/8">
        {confirmDelete ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-auto text-[13px] font-semibold text-[#9a3412] dark:text-[#fb923c]">Delete this trip, its expenses and plan?</span>
            <button type="button" onClick={() => setConfirmDelete(false)} className="h-10 rounded-full px-4 text-[13px] font-bold text-[#111814]/70 dark:text-[#eef1ec]/70">
              Keep it
            </button>
            <button
              type="button"
              onClick={() => {
                deleteTrip(trip.id);
                onBack();
              }}
              className="h-10 rounded-full bg-[#9a3412] px-4 text-[13px] font-bold text-white"
            >
              Delete
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#111814]/45 hover:text-[#9a3412] dark:text-[#eef1ec]/40">
            <Trash2 size={14} /> Delete trip
          </button>
        )}
      </div>

      {sheet?.type === "expense" && <ExpenseSheet key={sheet.data?.id || "new"} trip={trip} expense={sheet.data} onClose={() => setSheet(null)} onSaved={onToast} />}
      {sheet?.type === "trip" && <TripSheet trip={trip} onClose={() => setSheet(null)} />}
      {sheet?.type === "plan" && <PlanItemSheet key={sheet.data?.id || sheet.day || "new"} trip={trip} item={sheet.data} day={sheet.day} onClose={() => setSheet(null)} />}
      {sheet?.type === "undoSettle" && <UndoSettle trip={trip} item={sheet.data} onClose={() => setSheet(null)} />}
      {report && <TripReport trip={trip} onClose={() => setReport(false)} />}
    </div>
  );
}

function PlanList({ items = [], trip, fmt, onEdit }) {
  if (!items.length) return <p className="mt-3 text-[13px] text-[#111814]/40 dark:text-[#eef1ec]/35">Nothing planned yet.</p>;
  return (
    <ol className="mt-3 space-y-2">
      {items.map((it) => (
        <li key={it.id} className="flex items-start gap-3 rounded-2xl bg-[#f4f7f2] p-3 dark:bg-[#ffffff]/[0.04]">
          <button
            type="button"
            aria-label={it.done ? "Mark not done" : "Mark done"}
            onClick={() => togglePlanItem(trip.id, it.id)}
            className={`mt-0.5 grid h-5 w-5 flex-shrink-0 place-items-center rounded-md ring-2 transition ${it.done ? "bg-[#047857] ring-[#047857] dark:bg-[#34d399] dark:ring-[#34d399]" : "ring-[#111814]/20 dark:ring-[#eef1ec]/25"}`}
          >
            {it.done && <Check size={12} strokeWidth={3.5} className="text-white dark:text-[#0b1210]" />}
          </button>
          <button type="button" onClick={() => onEdit(it)} className="min-w-0 flex-1 text-left">
            <span className={`block text-[13.5px] font-bold ${it.done ? "text-[#111814]/40 line-through dark:text-[#eef1ec]/35" : "text-[#111814] dark:text-[#eef1ec]"}`}>
              {it.time && <span className="font-mono-tech mr-1.5 text-[12px] font-semibold text-[#047857] dark:text-[#34d399]">{it.time}</span>}
              {it.title}
            </span>
            {(it.place || it.note) && <span className="block truncate text-[12px] text-[#111814]/50 dark:text-[#eef1ec]/45">{[it.place, it.note].filter(Boolean).join(" · ")}</span>}
          </button>
          {it.cost > 0 && <span className="font-mono-tech text-[12.5px] tabular-nums text-[#111814]/60 dark:text-[#eef1ec]/55">{fmt(it.cost)}</span>}
        </li>
      ))}
    </ol>
  );
}

function UndoSettle({ trip, item, onClose }) {
  const nameOf = (id) => trip.people.find((p) => p.id === id)?.name ?? "Someone";
  return (
    <div className="fixed inset-x-0 bottom-6 z-[140] mx-auto flex w-fit items-center gap-3 rounded-full bg-[#111814] px-4 py-2.5 text-[13px] text-white shadow-xl dark:bg-[#eef1ec] dark:text-[#0b1210]">
      Undo {nameOf(item.paidBy)} → {nameOf(item.to)}?
      <button
        type="button"
        onClick={() => {
          deleteExpense(trip.id, item.id);
          onClose();
        }}
        className="rounded-full bg-[#9a3412] px-3 py-1 font-bold text-white"
      >
        Undo
      </button>
      <button type="button" onClick={onClose} className="font-bold opacity-70">
        Keep
      </button>
    </div>
  );
}
