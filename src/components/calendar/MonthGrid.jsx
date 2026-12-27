import { addDays, dayName } from "@/services/tools/cashFlow";
import { WEEK, monthCells } from "./board";
import { KIND, PAID_COLOR, TAX_COLOR } from "./kinds";

const SHOWN = 2; // names per day before "+2 more"

function Chip({ color, name, amount, done }) {
  return (
    <span className="block rounded-md border-l-[3px] py-[3px] pl-1.5 pr-0.5 text-[#eef1ec]" style={{ backgroundColor: `${color}2e`, borderColor: color }}>
      <span className={`line-clamp-2 hyphens-auto break-words text-[11.5px] font-semibold leading-[14px] tracking-[-0.01em] ${done ? "line-through opacity-60" : ""}`}>{name}</span>
      {amount && <span className="font-mono-tech block truncate text-[11px] font-medium leading-[14px] tabular-nums opacity-80">{amount}</span>}
    </span>
  );
}

/**
 * One month as an ordinary calendar. Wide screens show each day's items by
 * name, phones show a dot for each. Arrow keys move between days.
 */
export default function MonthGrid({ plan, month, today, picked, taxes, balances, onPick, fmt }) {
  const cells = monthCells(plan, month);
  const focus = picked.startsWith(month) ? picked : cells[0].date;
  const before = cells[0].col;
  const after = (cells.at(-1).row + 1) * 7 - cells.length - before;
  const blank = (n, side) => Array.from({ length: n }, (_, i) => <span key={`${side}${i}`} className="rounded-xl bg-white/[0.015]" />);

  const onKeyDown = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    const to = addDays(focus, by);
    if (!to.startsWith(month)) return;
    onPick(to);
    e.currentTarget.querySelector(`[data-day="${to}"]`)?.focus();
  };

  return (
    <div role="group" aria-label="Days of the month" onKeyDown={onKeyDown}>
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5" aria-hidden="true">
        {WEEK.map((d) => <span key={d} className="pb-1.5 text-center text-[12px] font-semibold text-[#eef1ec]/60 sm:pl-2 sm:text-left">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {blank(before, "before")}
        {cells.map((cell) => {
          const isToday = cell.date === today;
          const isPicked = cell.date === picked;
          const past = cell.date < today;
          const isShort = balances?.[cell.date] < -0.5;
          const dayTaxes = taxes.filter((t) => t.day === cell.day);
          const list = [
            ...cell.items.map((e) => ({ id: e.id, name: e.name || "Unnamed", amount: fmt(e.amount), color: e.paidOn ? PAID_COLOR : KIND[e.kind].color, done: Boolean(e.paidOn) })),
            ...dayTaxes.map((t) => ({ id: t.id, name: t.name, color: TAX_COLOR })),
          ];
          const label = [
            `${dayName(cell.date)}${isToday ? ", today" : ""}`,
            ...cell.items.map((e) => `${e.name || "Unnamed"} ${fmt(e.amount)}${e.paidOn ? ", done" : ""}`),
            ...dayTaxes.map((t) => t.name),
            isShort && "account runs short",
          ].filter(Boolean).join(", ");
          const look = isPicked
            ? "border-[#34d399] bg-[#34d399]/15"
            : isShort
              ? "border-[#ff8a73]/50 bg-[#ff8a73]/[0.12] hover:bg-[#ff8a73]/20"
              : `border-white/[0.07] hover:bg-white/10 ${past ? "bg-white/[0.02]" : "bg-white/[0.05]"}`;
          return (
            <button
              key={cell.date}
              type="button"
              data-day={cell.date}
              tabIndex={cell.date === focus ? 0 : -1}
              aria-pressed={isPicked}
              aria-label={label}
              onClick={() => onPick(cell.date)}
              className={`flex h-[52px] min-w-0 flex-col items-center rounded-xl border p-1 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-white sm:h-auto sm:min-h-[88px] sm:items-stretch sm:p-1 ${look}`}
            >
              <span className={`grid h-6 min-w-6 flex-none place-items-center self-center rounded-full px-1 text-[13.5px] font-bold tabular-nums sm:self-start ${isToday ? "bg-[#34d399] text-[#052e22]" : isShort ? "text-[#ff9d89]" : past ? "text-[#eef1ec]/60" : "text-[#eef1ec]"}`}>{cell.day}</span>
              <span className="mt-1 flex gap-[3px] sm:hidden">{list.slice(0, 4).map((e) => <span key={e.id} className="h-[7px] w-[7px] rounded-full" style={{ backgroundColor: e.color }} />)}</span>
              <span className={`mt-1 hidden min-w-0 flex-col gap-[3px] sm:flex ${past ? "opacity-70" : ""}`}>
                {list.slice(0, SHOWN).map((e) => <Chip key={e.id} color={e.color} name={e.name} amount={e.amount} done={e.done} />)}
                {list.length > SHOWN && <span className="pl-1.5 text-[11.5px] font-semibold leading-4 text-[#eef1ec]/70">+{list.length - SHOWN} more</span>}
              </span>
            </button>
          );
        })}
        {blank(after, "after")}
      </div>
    </div>
  );
}
