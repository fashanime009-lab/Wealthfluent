import Block from "@/components/plan/Block";
import { addDays, dayName } from "@/services/tools/cashFlow";
import { WEEK, monthCells, slabs } from "./board";
import { TAX_COLOR } from "./kinds";

const HALF = 50;
const TALL = 104;
const LEFT = HALF * 6 + 8;
const TOP = TALL + 30;
const W = HALF * 13 + 16;

const place = (col, row) => [LEFT + (col - row) * HALF, TOP + ((col + row) * HALF) / 2];
const tile = (x, y, half) => `${x - half},${y} ${x},${y - half / 2} ${x + half},${y} ${x},${y + half / 2}`;

/**
 * One month as a 3D board. Every day is a tile to press, and what's due that
 * day stands on it. Arrow keys move between days.
 */
export default function MonthBoard({ plan, month, today, picked, taxes, biggest, onPick, fmt }) {
  const cells = monthCells(plan, month);
  const rows = cells.at(-1).row + 1;
  const height = TOP + ((6 + rows - 1) * HALF) / 2 + HALF / 2 + 30;
  const used = new Set(cells.map((c) => `${c.col}-${c.row}`));
  const blanks = Array.from({ length: rows * 7 }, (_, i) => [i % 7, Math.floor(i / 7)]).filter(([c, r]) => !used.has(`${c}-${r}`));
  const taxDays = new Set(taxes.map((t) => t.day));
  const focus = picked.startsWith(month) ? picked : cells[0].date;

  const onKeyDown = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    const to = by ? addDays(focus, by) : focus;
    if (!to.startsWith(month)) return;
    onPick(to);
    e.currentTarget.querySelector(`[data-day="${to}"]`)?.focus();
  };

  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="block w-full select-none overflow-visible" role="group" aria-label="Days of the month" onKeyDown={onKeyDown}>
      {blanks.map(([col, row]) => {
        const [x, y] = place(col, row);
        return (
          <g key={`${col}-${row}`}>
            <polygon points={tile(x, y + 7, HALF - 2)} fill="#07110d" />
            <polygon points={tile(x, y, HALF - 2)} fill="#101d18" stroke="#1f362c" />
          </g>
        );
      })}
      {WEEK.map((name, col) => {
        const [x, y] = place(col, rows);
        return <text key={name} x={x - 8} y={y + 9} textAnchor="middle" fontWeight="600" fill="#eef1ec" opacity="0.6" className="text-[21px] sm:text-[14px]">{name}</text>;
      })}
      {cells.map((cell) => {
        const [x, y] = place(cell.col, cell.row);
        const isPicked = cell.date === picked;
        const isToday = cell.date === today;
        const past = cell.date < today;
        const label = `${dayName(cell.date)}${isToday ? ", today" : ""}: ${cell.items.length ? cell.items.map((e) => `${e.name || "Unnamed"} ${fmt(e.amount)}${e.paidOn ? ", done" : ""}`).join(", ") : "nothing due"}`;
        return (
          <g
            key={cell.date}
            data-day={cell.date}
            role="button"
            tabIndex={cell.date === focus ? 0 : -1}
            aria-pressed={isPicked}
            aria-label={label}
            onClick={() => onPick(cell.date)}
            className="group/day cursor-pointer outline-none"
          >
            <polygon points={tile(x, y + 7, HALF - 2)} fill="#07110d" />
            <polygon
              points={tile(x, y, HALF - 2)}
              fill={isPicked ? "#2f7d61" : isToday ? "#245645" : past ? "#14251e" : "#1b3429"}
              stroke={isToday ? "#34d399" : isPicked ? "#a7f3d0" : "#2b4b3d"}
              strokeWidth={isToday || isPicked ? 2.5 : 1}
              className="transition-[fill] group-hover/day:fill-[#2a5b48] group-focus-visible/day:stroke-[#ffffff]"
            />
            <text x={x} y={cell.items.length ? y + 22 : y + 6} textAnchor="middle" fontWeight="700" fill="#eef1ec" opacity={past ? 0.5 : 0.95} className="text-[25px] sm:text-[15px]">{cell.day}</text>
            {taxDays.has(cell.day) && <circle cx={x + 25} cy={y} r="5" fill={TAX_COLOR} />}
            {cell.items.length > 0 && (
              <g className="day-rise" style={{ "--d": `${(cell.col + cell.row) * 35}ms` }}>
                {slabs(cell, biggest, TALL).map((s) => <Block key={s.id} x={x} y={y - 4 - s.from} half={19} height={Math.max(2, s.height - 1.5)} color={s.color} />)}
              </g>
            )}
          </g>
        );
      })}
      {/* Names last, so no block covers one. Too small to read on a phone. */}
      {cells.filter((c) => c.items.length > 0).map((cell) => {
        const [x, y] = place(cell.col, cell.row);
        const parts = slabs(cell, biggest, TALL);
        const first = cell.items.reduce((big, e) => (e.amount > big.amount ? e : big));
        const name = first.name || "Unnamed";
        const text = `${name.length > 15 ? `${name.slice(0, 14).trim()}…` : name}${cell.items.length > 1 ? ` +${cell.items.length - 1}` : ""}`;
        return (
          <text key={cell.date} x={x} y={y - 22 - parts.reduce((sum, s) => sum + s.height, 0)} textAnchor="middle" fontSize="13" fontWeight="700" fill="#eef1ec" stroke="#0f1d17" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke" className="pointer-events-none hidden sm:block" aria-hidden="true">
            {text}
          </text>
        );
      })}
    </svg>
  );
}

