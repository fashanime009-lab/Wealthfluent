import { useId, useState } from "react";
import { createPersonalGoal, updatePersonalGoal, GOAL_CATEGORIES } from "@/services/personalGoals";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { currencies } from "@/data/currencies";
import { GOAL_TEMPLATES, monthsText, monthsUntilDate } from "./goalMath";
import Sheet, { fieldClass, fieldLabel, fieldInput, primaryBtn } from "./Sheet";

const EMOJIS = [...new Set([...GOAL_TEMPLATES.map((t) => t.emoji), "💰", "📈", "🛍️", "🎁", "🐶", "💻", "🎯"])];

function inMonths(n) {
  const d = new Date();
  d.setMonth(d.getMonth() + n);
  return d.toISOString().slice(0, 10);
}

// Create a goal (optionally from a template) or edit an existing one.
export default function CreateGoalModal({ open, onClose, template = null, goal = null, onCreated }) {
  const id = useId();
  const { settings } = useSettings();
  const symbol = (currencies.find((c) => c.code === settings.currency) || currencies[0]).symbol;
  const editing = !!goal;

  // The parent mounts this fresh each time it opens, so the starting
  // values come straight from the goal or template.
  const [title, setTitle] = useState(goal?.title ?? template?.title ?? "");
  const [emoji, setEmoji] = useState(goal?.emoji ?? template?.emoji ?? "🎯");
  const [category, setCategory] = useState(goal?.category ?? template?.category ?? GOAL_CATEGORIES[0].id);
  const [targetAmount, setTargetAmount] = useState(goal?.targetAmount ? String(goal.targetAmount) : "");
  const [startingAmount, setStartingAmount] = useState("");
  const [targetDate, setTargetDate] = useState(() => goal?.targetDate ?? (goal ? "" : inMonths(12)));

  const target = Number(targetAmount) || 0;
  const start = editing ? goal.currentAmount : Number(startingAmount) || 0;
  const months = monthsUntilDate(targetDate);
  const perMonth = target > start && months > 0 ? (target - start) / Math.max(months, 1) : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !target) return;
    if (editing) {
      updatePersonalGoal(goal.id, {
        title: title.trim(),
        emoji,
        category,
        targetAmount: target,
        targetDate: targetDate || null,
        completed: goal.currentAmount >= target ? goal.completed : false,
      });
      onClose();
      return;
    }
    const created = createPersonalGoal({
      title: title.trim(),
      emoji,
      category,
      targetAmount: target,
      startingAmount: Number(startingAmount) || 0,
      targetDate: targetDate || null,
    });
    onCreated?.(created);
    onClose();
  };

  return (
    <Sheet open={open} onClose={onClose} eyebrow={editing ? "Edit goal" : "New goal"} title={editing ? goal.title : template ? template.title : "What are you saving for?"}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Icon">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              role="radio"
              aria-checked={emoji === e}
              onClick={() => setEmoji(e)}
              className={`grid h-10 w-10 place-items-center rounded-xl text-[20px] transition ${
                emoji === e
                  ? "bg-[#047857]/12 ring-2 ring-[#047857] dark:bg-[#34d399]/12 dark:ring-[#34d399]"
                  : "bg-[#f4f7f2] hover:scale-105 dark:bg-[#ffffff]/[0.05]"
              }`}
            >
              {e}
            </button>
          ))}
        </div>

        <label className={fieldClass}>
          <span className={fieldLabel}>Goal name</span>
          <input
            id={`${id}-title`}
            type="text"
            required
            autoFocus={!template && !editing}
            maxLength={60}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Trip to Japan"
            className={fieldInput}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className={fieldClass}>
            <span className={fieldLabel}>Target ({symbol})</span>
            <input
              type="number"
              inputMode="decimal"
              required
              min="1"
              autoFocus={!!template && !editing}
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              placeholder="500000"
              className={`${fieldInput} font-mono-tech tabular-nums`}
            />
          </label>
          {editing ? (
            <div className={`${fieldClass} opacity-70`}>
              <span className={fieldLabel}>Saved so far</span>
              <p className={`${fieldInput} font-mono-tech tabular-nums`}>{formatCurrency(goal.currentAmount, settings.currency)}</p>
            </div>
          ) : (
            <label className={fieldClass}>
              <span className={fieldLabel}>Already saved</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                value={startingAmount}
                onChange={(e) => setStartingAmount(e.target.value)}
                placeholder="0"
                className={`${fieldInput} font-mono-tech tabular-nums`}
              />
            </label>
          )}
        </div>

        <div className={fieldClass}>
          <label htmlFor={`${id}-date`} className={fieldLabel}>
            Reach it by
          </label>
          <input id={`${id}-date`} type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className={fieldInput} />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[
              ["6 mo", 6],
              ["1 yr", 12],
              ["2 yrs", 24],
              ["5 yrs", 60],
            ].map(([label, n]) => (
              <button
                key={label}
                type="button"
                onClick={() => setTargetDate(inMonths(n))}
                className="rounded-full bg-[#ffffff] px-3 py-1 text-[12px] font-bold text-[#111814]/70 ring-1 ring-[#111814]/10 transition hover:text-[#047857] hover:ring-[#047857]/40 dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/70 dark:ring-[#eef1ec]/10"
              >
                {label}
              </button>
            ))}
            {targetDate && (
              <button type="button" onClick={() => setTargetDate("")} className="px-2 py-1 text-[12px] font-semibold text-[#111814]/45 hover:text-[#111814] dark:text-[#eef1ec]/45">
                No date
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1" role="radiogroup" aria-label="Category">
          {GOAL_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={category === c.id}
              onClick={() => setCategory(c.id)}
              className={`rounded-full px-3 py-1.5 text-[12px] font-bold transition ${
                category === c.id
                  ? "bg-[#111814] text-white dark:bg-[#eef1ec] dark:text-[#0b1210]"
                  : "bg-[#111814]/[0.05] text-[#111814]/65 hover:text-[#111814] dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/60"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl bg-[#052e22] px-4 py-3.5 text-[13.5px] leading-6 text-[#eef1ec]/80">
          {perMonth ? (
            <>
              That's{" "}
              <strong className="font-mono-tech text-[15px] text-[#34d399]">{formatCurrency(perMonth, settings.currency)}</strong> a month for{" "}
              {monthsText(months)}.
            </>
          ) : target && start >= target ? (
            "You already have enough for this one."
          ) : (
            "Add a target and a date to see what it takes each month."
          )}
        </div>

        <button type="submit" className={`${primaryBtn} mt-2 w-full`}>
          {editing ? "Save changes" : "Create goal"}
        </button>
      </form>
    </Sheet>
  );
}
