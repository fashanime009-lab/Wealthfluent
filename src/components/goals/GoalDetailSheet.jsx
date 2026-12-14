import { useState } from "react";
import { Pencil, Plus, RotateCcw, Trash2, Undo2, CheckCircle2 } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { completePersonalGoal, deletePersonalGoal, removeContribution, reopenPersonalGoal } from "@/services/personalGoals";
import { balanceSeries, finishAt, goalEmoji, goalLine, goalStats, monthLabel, monthsText, monthsUntilDate, STATUS, TONE_PILL } from "./goalMath";
import Sheet, { primaryBtn, ghostBtn } from "./Sheet";

// Saved balance over time, with the target as a dashed line.
function BalanceChart({ goal }) {
  const pts = balanceSeries(goal);
  const W = 400;
  const H = 120;
  const t0 = pts[0].t;
  const t1 = Math.max(pts[pts.length - 1].t, t0 + 1);
  const top = Math.max(goal.targetAmount || 0, ...pts.map((p) => p.v), 1);
  const x = (t) => ((t - t0) / (t1 - t0)) * W;
  const y = (v) => H - 6 - (v / top) * (H - 16);
  // step line: the balance only changes when money is logged
  let d = `M ${x(pts[0].t)} ${y(pts[0].v)}`;
  for (let i = 1; i < pts.length; i++) d += ` H ${x(pts[i].t)} V ${y(pts[i].v)}`;
  const area = `${d} V ${H} H 0 Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-[120px] w-full overflow-visible" role="img" aria-label="Saved balance over time">
      <defs>
        <linearGradient id="goal-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1="0" x2={W} y1={y(goal.targetAmount)} y2={y(goal.targetAmount)} stroke="currentColor" strokeOpacity="0.3" strokeDasharray="4 5" />
      <path d={area} fill="url(#goal-area)" />
      <path d={d} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinejoin="round" className="goal-line" />
      <circle cx={x(pts[pts.length - 1].t)} cy={y(pts[pts.length - 1].v)} r="4.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

function niceStep(max) {
  const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(max, 1))) - 2));
  return Math.max(1, p * (max / p > 500 ? 5 : 1));
}

// "What if I saved X a month?": drag and see the finish date move.
function WhatIf({ goal, fmt }) {
  const s = goalStats(goal);
  const base = s.pace && s.pace > 0 ? s.pace : s.needPerMonth || s.target / 24;
  const max = Math.max(base * 2.5, s.needPerMonth * 1.5, s.remaining / 6, 1000);
  const step = niceStep(max);
  const [per, setPer] = useState(() => Math.max(step, Math.round(base / step) * step));
  const f = finishAt(goal, per);
  const monthsToDate = monthsUntilDate(goal.targetDate);
  const diff = f && monthsToDate != null ? Math.round(monthsToDate - f.months) : null;

  return (
    <section className="mt-5 rounded-3xl bg-[#052e22] p-5 text-[#eef1ec]">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#eef1ec]/50">What if I save</h3>
        <span className="font-mono-tech text-[20px] font-semibold tabular-nums text-[#34d399]">{fmt(per)}/mo</span>
      </div>
      <input
        type="range"
        min={step}
        max={Math.ceil(max / step) * step}
        step={step}
        value={per}
        onChange={(e) => setPer(Number(e.target.value))}
        aria-label="Amount saved each month"
        className="mt-3 w-full accent-[#34d399]"
      />
      <p className="mt-2 text-[14px] leading-6 text-[#eef1ec]/80">
        {f ? (
          <>
            Done by <strong className="text-[#eef1ec]">{monthLabel(f.date)}</strong>, in {monthsText(f.months)}
            {diff != null && (
              <span className={diff >= 0 ? "text-[#34d399]" : "text-[#f2c94c]"}>
                {" "}
                · {diff === 0 ? "right on your date" : diff > 0 ? `${monthsText(diff)} early` : `${monthsText(-diff)} late`}
              </span>
            )}
          </>
        ) : (
          "Drag to pick a monthly amount."
        )}
      </p>
      {s.pace > 0 && <p className="mt-1 text-[12px] text-[#eef1ec]/45">You're saving about {fmt(s.pace)}/mo now.</p>}
    </section>
  );
}

export default function GoalDetailSheet({ goal, onClose, onAddMoney, onEdit }) {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  const fmtFull = (v) => formatCurrency(v, settings.currency);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!goal) return null;
  const s = goalStats(goal);
  const status = STATUS[s.status];
  const log = (goal.contributions || []).map((c, i) => ({ ...c, i })).reverse();

  const facts = [
    ["Saved", fmtFull(s.saved)],
    ["Still to go", fmtFull(s.remaining)],
    ["Time left", s.status === "done" ? "—" : s.monthsLeft == null ? "No date" : s.monthsLeft <= 0 ? "Date passed" : monthsText(s.monthsLeft)],
    ["Needed a month", s.needPerMonth ? fmtFull(s.needPerMonth) : "—"],
    ["Your pace", s.pace != null ? `${fmtFull(s.pace)}/mo` : "After 1 month"],
    ["At your pace", s.finishDate ? monthLabel(s.finishDate) : s.status === "done" ? "Done" : "—"],
  ];

  return (
    <Sheet open={!!goal} onClose={onClose} eyebrow={`${goalEmoji(goal)}  Goal`} title={goal.title}>
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${TONE_PILL[status.tone]}`}>{status.label}</span>
        <span className="text-[12.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">{goalLine(goal, s, fmt)}</span>
      </div>

      <div className="mt-5 rounded-3xl bg-[#f4f7f2] p-4 text-[#111814] dark:bg-[#ffffff]/[0.04] dark:text-[#eef1ec]">
        <div className="flex items-baseline justify-between">
          <p className="font-mono-tech text-[28px] font-semibold tabular-nums">{fmt(s.saved)}</p>
          <p className="font-mono-tech text-[13px] tabular-nums opacity-55">
            {Math.floor(s.pct)}% of {fmt(s.target)}
          </p>
        </div>
        <div className="mt-3">
          <BalanceChart goal={goal} />
        </div>
        <div className="mt-1 flex justify-between text-[11px] opacity-50">
          <span>{goal.createdAt ? monthLabel(goal.createdAt) : "start"}</span>
          <span>- - target</span>
          <span>today</span>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2">
        {facts.map(([k, v]) => (
          <div key={k} className="rounded-2xl px-3.5 py-2.5 ring-1 ring-[#111814]/8 dark:ring-[#eef1ec]/10">
            <dt className="text-[11.5px] font-semibold text-[#111814]/50 dark:text-[#eef1ec]/45">{k}</dt>
            <dd className="font-mono-tech mt-0.5 text-[14.5px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">{v}</dd>
          </div>
        ))}
      </dl>

      {s.status !== "done" && <WhatIf goal={goal} fmt={fmtFull} />}

      <div className="mt-5 flex flex-wrap gap-2">
        {s.status !== "done" ? (
          <>
            <button type="button" onClick={() => onAddMoney(goal)} className={primaryBtn}>
              <Plus size={16} /> Add money
            </button>
            <button type="button" onClick={() => completePersonalGoal(goal.id)} className={ghostBtn}>
              <CheckCircle2 size={16} /> Mark done
            </button>
          </>
        ) : (
          <button type="button" onClick={() => reopenPersonalGoal(goal.id)} className={ghostBtn}>
            <RotateCcw size={16} /> Reopen
          </button>
        )}
        <button type="button" onClick={() => onEdit(goal)} className={ghostBtn}>
          <Pencil size={15} /> Edit
        </button>
      </div>

      <h3 className="mt-7 text-[12px] font-bold uppercase tracking-[0.1em] text-[#111814]/45 dark:text-[#eef1ec]/40">History</h3>
      {log.length === 0 ? (
        <p className="mt-2 text-[13.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">Nothing logged yet. Add money each time you save toward this.</p>
      ) : (
        <ul className="mt-2 divide-y divide-[#111814]/8 dark:divide-[#eef1ec]/8">
          {log.map((c) => (
            <li key={c.i} className="group/row flex items-center gap-3 py-2.5">
              <span
                className={`grid h-8 w-8 flex-shrink-0 place-items-center rounded-full text-[13px] font-bold ${
                  c.amount < 0 ? "bg-[#9a3412]/10 text-[#9a3412] dark:text-[#fb923c]" : "bg-[#047857]/10 text-[#047857] dark:text-[#34d399]"
                }`}
              >
                {c.amount < 0 ? "−" : "+"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono-tech text-[14px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">{fmtFull(Math.abs(c.amount))}</p>
                <p className="truncate text-[12px] text-[#111814]/50 dark:text-[#eef1ec]/45">
                  {new Date(c.date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
                  {c.note ? ` · ${c.note}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeContribution(goal.id, c.i)}
                aria-label="Undo this entry"
                title="Undo this entry"
                className="grid h-8 w-8 place-items-center rounded-full text-[#111814]/35 transition hover:bg-[#111814]/5 hover:text-[#111814] dark:text-[#eef1ec]/35 dark:hover:text-[#eef1ec] sm:opacity-0 sm:group-hover/row:opacity-100 sm:focus:opacity-100"
              >
                <Undo2 size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 border-t border-[#111814]/8 pt-5 dark:border-[#eef1ec]/8">
        {confirmDelete ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-auto text-[13px] font-semibold text-[#9a3412] dark:text-[#fb923c]">Delete this goal and its history?</span>
            <button type="button" onClick={() => setConfirmDelete(false)} className="h-10 rounded-full px-4 text-[13px] font-bold text-[#111814]/70 dark:text-[#eef1ec]/70">
              Keep it
            </button>
            <button
              type="button"
              onClick={() => {
                deletePersonalGoal(goal.id);
                onClose();
              }}
              className="h-10 rounded-full bg-[#9a3412] px-4 text-[13px] font-bold text-white"
            >
              Delete
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#111814]/45 transition hover:text-[#9a3412] dark:text-[#eef1ec]/40 dark:hover:text-[#fb923c]"
          >
            <Trash2 size={14} /> Delete goal
          </button>
        )}
      </div>
    </Sheet>
  );
}
