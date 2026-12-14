import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { goalEmoji, goalLine, goalStats, monthLabel, STATUS, TONE_PILL } from "./goalMath";

export default function GoalCard({ goal, trip = null, onAddMoney, onOpen, index = 0 }) {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  const s = goalStats(goal);
  const status = STATUS[s.status];
  const done = s.status === "done";

  return (
    <article
      style={{ "--i": index }}
      className={`goal-card group relative flex flex-col rounded-3xl p-5 transition duration-300 hover:-translate-y-1 sm:p-6 ${
        done
          ? "bg-[radial-gradient(320px_200px_at_85%_0%,#0d5a40_0%,#052e22_80%)] text-[#eef1ec] shadow-[0_24px_44px_-30px_rgba(5,46,34,0.9)]"
          : "bg-[#ffffff] shadow-[0_22px_44px_-36px_rgba(20,40,30,0.45)] ring-1 ring-[#111814]/6 hover:shadow-[0_26px_44px_-28px_rgba(20,40,30,0.5)] dark:bg-[#0f1714] dark:shadow-none dark:ring-[#eef1ec]/10"
      }`}
    >
      {/* the whole card opens the goal; the Add button sits above it */}
      <button type="button" onClick={() => onOpen(goal)} className="absolute inset-0 rounded-3xl" aria-label={`Open ${goal.title}`} />

      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`grid h-12 w-12 flex-shrink-0 place-items-center rounded-2xl text-[24px] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-6 group-hover:scale-110 ${
            done ? "bg-[#eef1ec]/10" : "bg-[#f4f7f2] dark:bg-[#ffffff]/[0.05]"
          }`}
        >
          {goalEmoji(goal)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className={`truncate text-[16px] font-bold ${done ? "text-[#eef1ec]" : "text-[#111814] dark:text-[#eef1ec]"}`}>{goal.title}</h3>
          <p className={`mt-0.5 text-[12px] ${done ? "text-[#eef1ec]/60" : "text-[#111814]/50 dark:text-[#eef1ec]/45"}`}>
            {goal.targetDate ? `by ${monthLabel(goal.targetDate)}` : "no target date"}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-bold ${done ? "bg-[#34d399]/15 text-[#34d399]" : TONE_PILL[status.tone]}`}>
          {done ? "Reached 🎉" : status.label}
        </span>
      </div>

      <div className="mt-5 flex items-baseline justify-between gap-2">
        <p className={`font-mono-tech text-[26px] font-semibold leading-none tabular-nums ${done ? "text-[#34d399]" : "text-[#111814] dark:text-[#eef1ec]"}`}>
          {fmt(s.saved)}
        </p>
        <p className={`font-mono-tech text-[13px] tabular-nums ${done ? "text-[#eef1ec]/55" : "text-[#111814]/45 dark:text-[#eef1ec]/40"}`}>
          of {fmt(s.target)}
        </p>
      </div>

      <div className={`relative mt-3 h-2.5 rounded-full ${done ? "bg-[#eef1ec]/12" : "bg-[#111814]/8 dark:bg-[#eef1ec]/10"}`}>
        <div
          className={`goal-bar h-full rounded-full ${done ? "bg-[#34d399]" : s.status === "behind" || s.status === "overdue" ? "bg-[#d6a52a]" : "bg-[#047857] dark:bg-[#34d399]"}`}
          style={{ width: `${Math.max(s.pct > 0 ? 3 : 0, s.pct)}%` }}
        />
        {[25, 50, 75].map((m) => (
          <span
            key={m}
            aria-hidden="true"
            className={`absolute top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full ${s.pct >= m ? "bg-[#ffffff]/80" : done ? "bg-[#eef1ec]/30" : "bg-[#111814]/20 dark:bg-[#eef1ec]/25"}`}
            style={{ left: `${m}%` }}
          />
        ))}
      </div>
      <div className={`mt-2 flex justify-between text-[11.5px] font-semibold ${done ? "text-[#eef1ec]/60" : "text-[#111814]/50 dark:text-[#eef1ec]/45"}`}>
        <span>{Math.floor(s.pct)}%</span>
        {!done && s.nextMilestone && s.nextMilestone < 100 && <span>next: {s.nextMilestone}%</span>}
      </div>

      <p className={`mt-3 min-h-[2.5em] text-[13px] leading-5 ${done ? "text-[#eef1ec]/75" : "text-[#111814]/65 dark:text-[#eef1ec]/60"}`}>
        {goalLine(goal, s, fmt)}
      </p>

      {!done && (
        <div className="relative mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => onAddMoney(goal)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#047857] px-4 text-[13px] font-bold text-white shadow-[0_8px_16px_-8px_rgba(4,120,87,0.9)] transition hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#0b1210]"
          >
            <Plus size={15} /> Add money
          </button>
          {trip && (
            <Link
              to={`/trips?trip=${encodeURIComponent(trip.id)}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold text-[#111814] ring-1 ring-[#111814]/12 transition hover:ring-[#111814]/30 dark:text-[#eef1ec] dark:ring-[#eef1ec]/15"
            >
              {trip.emoji} Open trip
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
