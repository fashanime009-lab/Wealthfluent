import Block from "@/components/plan/Block";
import { monthName } from "@/services/tools/months";
import { monthCells, slabs } from "./board";

const HALF = 12;
const TALL = 40;
const LEFT = HALF * 6 + 2;
const TOP = TALL + 6;

function Mini({ plan, month, today, biggest }) {
  const cells = monthCells(plan, month);
  return (
    <svg viewBox={`0 0 ${HALF * 13 + 4} ${TOP + HALF * 6}`} className="block w-full" aria-hidden="true">
      {cells.map((cell) => {
        const x = LEFT + (cell.col - cell.row) * HALF;
        const y = TOP + ((cell.col + cell.row) * HALF) / 2;
        const h = HALF - 0.7;
        return (
          <g key={cell.date}>
            <polygon points={`${x - h},${y} ${x},${y - h / 2} ${x + h},${y} ${x},${y + h / 2}`} fill={cell.date === today ? "#34d399" : cell.date < today ? "#172a22" : "#24463a"} />
            {cell.items.length > 0 && slabs(cell, biggest, TALL).map((s) => <Block key={s.id} x={x} y={y - s.from} half={6} height={s.height} color={s.color} />)}
          </g>
        );
      })}
    </svg>
  );
}

/** Twelve small months, each opening the big board. */
export default function YearBoard({ plan, year, today, heavy, biggest, onOpen, fmt }) {
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
      {year.map((m) => {
        const short = m.income > 0 && m.left < -0.5;
        const isHeavy = m.month === heavy;
        return (
          <li key={m.month}>
            <button
              type="button"
              onClick={() => onOpen(m.month)}
              aria-label={`Open ${monthName(m.month)}. ${fmt(m.out)} going out${short ? `, ${fmt(-m.left)} more than comes in` : ""}`}
              className={`block h-full w-full rounded-2xl border p-3 text-left transition hover:bg-white/[0.07] ${isHeavy ? "border-[#f2c14e]/60 bg-[#f2c14e]/[0.07]" : "border-white/10 bg-white/[0.03]"}`}
            >
              <span className="flex items-baseline justify-between gap-2 text-[13.5px] font-bold text-[#eef1ec]">
                {monthName(m.month, "short")}
                {isHeavy && <span className="text-[11.5px] font-semibold text-[#f2c14e]">heaviest</span>}
              </span>
              <Mini plan={plan} month={m.month} today={today} biggest={biggest} />
              <span className="font-mono-tech mt-1 block text-[14px] font-semibold tabular-nums text-[#eef1ec]">{fmt(m.out)}</span>
              <span className={`block text-[12px] leading-4 ${short ? "font-semibold text-[#ff8a73]" : "text-[#eef1ec]/60"}`}>{short ? `${fmt(-m.left)} over your pay` : "going out"}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
