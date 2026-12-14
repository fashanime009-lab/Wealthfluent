import { useRef, useState } from "react";
import { Check, Download, Upload } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { addContribution, getPersonalGoals, restorePersonalGoals } from "@/services/personalGoals";
import { goalEmoji, goalStats, relativeDay } from "./goalMath";

const card =
  "rounded-3xl bg-[#ffffff] p-5 shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10 sm:p-6";
const head = "text-[12px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40";

// This month: each dated goal's share, what's gone in, and one tap to log
// the rest.
export function MonthPlan({ plan, monthName, onLogged }) {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  const total = plan.reduce((t, p) => t + p.share, 0);
  const logged = plan.reduce((t, p) => t + Math.min(p.logged, p.share), 0);
  const pct = total ? (logged / total) * 100 : 0;
  const allDone = plan.length > 0 && plan.every((p) => p.left < 1);

  return (
    <section className={card}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={head}>{monthName} plan</h2>
        <span className="font-mono-tech text-[12.5px] tabular-nums text-[#111814]/55 dark:text-[#eef1ec]/50">
          {fmt(logged)} / {fmt(total)}
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10">
        <div className="goal-bar h-full rounded-full bg-[#047857] dark:bg-[#34d399]" style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      {plan.length === 0 ? (
        <p className="mt-4 text-[13.5px] leading-6 text-[#111814]/55 dark:text-[#eef1ec]/50">
          Give a goal a target date and its monthly share shows up here.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {plan.map(({ goal, share, logged: got, left }) => {
            const done = left < 1;
            return (
              <li key={goal.id} className="flex items-center gap-3 rounded-2xl bg-[#f4f7f2] px-3 py-2.5 dark:bg-[#ffffff]/[0.04]">
                <span aria-hidden="true" className="text-[20px]">
                  {goalEmoji(goal)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold text-[#111814] dark:text-[#eef1ec]">{goal.title}</p>
                  <p className="font-mono-tech text-[11.5px] tabular-nums text-[#111814]/50 dark:text-[#eef1ec]/45">
                    {fmt(Math.min(got, share))} of {fmt(share)}
                  </p>
                </div>
                {done ? (
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#047857] text-white dark:bg-[#34d399] dark:text-[#0b1210]" aria-label="Done for this month">
                    <Check size={16} strokeWidth={3} />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const before = goalStats(goal);
                      const updated = addContribution(goal.id, Math.round(left), `${monthName} share`);
                      onLogged?.(updated, before);
                    }}
                    className="font-mono-tech h-8 flex-shrink-0 rounded-full bg-[#ffffff] px-3 text-[12px] font-bold text-[#047857] ring-1 ring-[#047857]/30 transition hover:bg-[#047857] hover:text-white dark:bg-transparent dark:text-[#34d399] dark:ring-[#34d399]/30 dark:hover:bg-[#34d399] dark:hover:text-[#0b1210]"
                  >
                    + {fmt(left)}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {allDone && <p className="mt-3 text-[13px] font-semibold text-[#047857] dark:text-[#34d399]">All set for {monthName}. 🎉</p>}
    </section>
  );
}

export function StreakCard({ streak, badges }) {
  const got = badges.filter((b) => b.done).length;
  return (
    <section className={card}>
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 flex-shrink-0 place-items-center rounded-2xl bg-[radial-gradient(circle_at_30%_20%,#fde68a,#f59e0b)] text-[28px] shadow-[0_10px_20px_-10px_rgba(245,158,11,0.9)]">
          🔥
        </div>
        <div>
          <p className="font-mono-tech text-[26px] font-semibold leading-none tabular-nums text-[#111814] dark:text-[#eef1ec]">
            {streak.months} <span className="font-display text-[15px] font-bold">month{streak.months === 1 ? "" : "s"}</span>
          </p>
          <p className="mt-1 text-[12.5px] leading-5 text-[#111814]/55 dark:text-[#eef1ec]/50">
            {streak.months === 0
              ? "Log a deposit to start a saving streak."
              : streak.thisMonth
                ? "in a row with money saved. Keep it going."
                : "in a row. Log something this month to keep it."}
          </p>
        </div>
      </div>
      <div className="mt-5 flex items-baseline justify-between">
        <h2 className={head}>Milestones</h2>
        <span className="text-[12px] font-semibold text-[#111814]/45 dark:text-[#eef1ec]/40">
          {got} of {badges.length}
        </span>
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {badges.map((b) => (
          <li
            key={b.id}
            title={b.label}
            className={`flex flex-col items-center gap-1 rounded-2xl px-1 py-2.5 text-center ${
              b.done ? "bg-[#047857]/8 dark:bg-[#34d399]/10" : "bg-[#111814]/[0.03] dark:bg-[#eef1ec]/[0.03]"
            }`}
          >
            <span aria-hidden="true" className={`text-[22px] ${b.done ? "" : "opacity-30 grayscale"}`}>
              {b.emoji}
            </span>
            <span className={`text-[10.5px] font-semibold leading-tight ${b.done ? "text-[#111814]/75 dark:text-[#eef1ec]/75" : "text-[#111814]/35 dark:text-[#eef1ec]/30"}`}>
              {b.label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ActivityCard({ items, onOpen }) {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  return (
    <section className={card}>
      <h2 className={head}>Recent activity</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-[13.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">Deposits you log show up here.</p>
      ) : (
        <ul className="mt-3 space-y-1">
          {items.map((c, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => onOpen(c.goal)}
                className="flex w-full items-center gap-3 rounded-xl px-1.5 py-2 text-left transition hover:bg-[#111814]/[0.04] dark:hover:bg-[#eef1ec]/[0.05]"
              >
                <span aria-hidden="true" className="text-[18px]">
                  {goalEmoji(c.goal)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-[#111814] dark:text-[#eef1ec]">{c.goal.title}</span>
                  <span className="block truncate text-[11.5px] text-[#111814]/45 dark:text-[#eef1ec]/40">
                    {relativeDay(c.date)}
                    {c.note ? ` · ${c.note}` : ""}
                  </span>
                </span>
                <span
                  className={`font-mono-tech text-[13px] font-semibold tabular-nums ${
                    c.amount < 0 ? "text-[#9a3412] dark:text-[#fb923c]" : "text-[#047857] dark:text-[#34d399]"
                  }`}
                >
                  {c.amount < 0 ? "−" : "+"}
                  {fmt(Math.abs(c.amount))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Goals live only in this browser, so a way to keep a copy matters.
export function BackupCard({ onMessage }) {
  const file = useRef(null);
  const [busy, setBusy] = useState(false);

  const download = () => {
    const data = JSON.stringify({ app: "finaiw-goals", version: 1, exportedAt: new Date().toISOString(), goals: getPersonalGoals() }, null, 2);
    const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `finaiw-goals-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onMessage("Backup downloaded");
  };

  const restore = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    try {
      const parsed = JSON.parse(await f.text());
      const n = restorePersonalGoals(Array.isArray(parsed) ? parsed : parsed.goals);
      onMessage(`Restored ${n} goal${n === 1 ? "" : "s"}`);
    } catch (err) {
      onMessage(err.message?.startsWith("No goals") || err.message?.startsWith("Not a") ? err.message : "That file isn't a FINAIW goals backup");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-3xl p-5 ring-1 ring-[#111814]/8 dark:ring-[#eef1ec]/10 sm:flex-row sm:items-center sm:p-6">
      <img src="/3d/nav-icon-padlock.webp" alt="" aria-hidden="true" width="64" height="64" loading="lazy" className="h-14 w-14 flex-shrink-0" />
      <div className="flex-1">
        <h2 className="text-[15px] font-bold text-[#111814] dark:text-[#eef1ec]">Your goals stay on this device</h2>
        <p className="mt-1 text-[13px] leading-6 text-[#111814]/55 dark:text-[#eef1ec]/50">
          Nothing is uploaded. Keep a backup file, and restore it on a new phone or browser, or after clearing your data.
        </p>
      </div>
      <div className="flex flex-shrink-0 flex-wrap gap-2">
        <button
          type="button"
          onClick={download}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#111814] px-4 text-[13px] font-bold text-white transition hover:-translate-y-px dark:bg-[#eef1ec] dark:text-[#0b1210]"
        >
          <Download size={15} /> Download backup
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => file.current?.click()}
          className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-bold text-[#111814] ring-1 ring-[#111814]/15 transition hover:ring-[#111814]/35 dark:text-[#eef1ec] dark:ring-[#eef1ec]/15"
        >
          <Upload size={15} /> Restore
        </button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={restore} />
      </div>
    </section>
  );
}
