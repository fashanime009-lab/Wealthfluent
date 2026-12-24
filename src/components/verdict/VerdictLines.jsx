import { useState } from "react";

const LINE = {
  green: { stroke: "stroke-[#047857] dark:stroke-[#34d399]", fill: "fill-[#047857] dark:fill-[#34d399]", dot: "bg-[#047857] dark:bg-[#34d399]" },
  gold: { stroke: "stroke-[#d99a1c] dark:stroke-[#f2c14e]", fill: "fill-[#d99a1c] dark:fill-[#f2c14e]", dot: "bg-[#d99a1c] dark:bg-[#f2c14e]" },
};
const W = 560;
const H = 240;
const PAD = { top: 14, right: 14, bottom: 14, left: 14 };

/**
 * Two sides of a verdict, year by year. Point at, touch or arrow through the
 * chart to read any year; with nothing picked it reads the last one.
 *
 * data   [{ year, [key]: value }]
 * lines  [{ key, label, color: "green" | "gold" }]
 */
export default function VerdictLines({ data, lines, fmt, ariaLabel }) {
  const [picked, setPicked] = useState(null);
  if (!data?.length) return null;

  const last = data.length - 1;
  const at = Math.min(picked ?? last, last);
  const values = data.flatMap((d) => lines.map((l) => d[l.key]));
  const min = Math.min(0, ...values);
  const max = Math.max(1, ...values) * 1.06;
  const x = (i) => PAD.left + (i / (last || 1)) * (W - PAD.left - PAD.right);
  const y = (v) => H - PAD.bottom - ((v - min) / (max - min)) * (H - PAD.top - PAD.bottom);

  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    setPicked(Math.max(0, Math.min(last, Math.round(((px - PAD.left) / (W - PAD.left - PAD.right)) * last))));
  };
  const onKeyDown = (e) => {
    const move = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: last }[e.key];
    if (move === undefined) return;
    e.preventDefault();
    setPicked(Math.max(0, Math.min(last, move)));
  };
  const reading = `Year ${data[at].year}: ${lines.map((l) => `${l.label} ${fmt(data[at][l.key])}`).join(", ")}`;

  return (
    <div>
      <div className="grid gap-x-5 gap-y-2 min-[420px]:grid-cols-[auto_1fr_1fr]">
        <p className="font-mono-tech text-[14px] font-semibold text-[#111814] dark:text-[#eef1ec]">Year {data[at].year}</p>
        {lines.map((l) => (
          <p key={l.key} className="text-[13px] text-[#111814]/65 dark:text-[#eef1ec]/65">
            <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${LINE[l.color].dot}`} />
            {l.label}
            <span className="font-mono-tech block text-[14.5px] font-semibold tabular-nums text-[#111814] dark:text-[#eef1ec]">{fmt(data[at][l.key])}</span>
          </p>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={data[0].year}
        aria-valuemax={data[last].year}
        aria-valuenow={data[at].year}
        aria-valuetext={reading}
        onKeyDown={onKeyDown}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setPicked(null)}
        style={{ touchAction: "pan-y" }}
        className="mt-4 w-full cursor-crosshair rounded-xl bg-[#f6f7f3] outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/50 dark:bg-[#0b1210]"
      >
        <line x1={PAD.left} x2={W - PAD.right} y1={y(0)} y2={y(0)} className="stroke-[#111814]/20 dark:stroke-[#eef1ec]/20" />
        <line x1={x(at)} x2={x(at)} y1={PAD.top} y2={H - PAD.bottom} strokeDasharray="4 4" className="stroke-[#111814]/25 dark:stroke-[#eef1ec]/25" />
        {lines.map((l) => (
          <g key={l.key}>
            <polyline
              points={data.map((d, i) => `${x(i).toFixed(1)},${y(d[l.key]).toFixed(1)}`).join(" ")}
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={LINE[l.color].stroke}
            />
            <circle cx={x(at)} cy={y(data[at][l.key])} r="5.5" strokeWidth="2.5" className={`${LINE[l.color].fill} stroke-[#ffffff] dark:stroke-[#0b1210]`} />
          </g>
        ))}
      </svg>
      <div className="mt-1.5 flex justify-between font-mono-tech text-[12px] text-[#111814]/60 dark:text-[#eef1ec]/60" aria-hidden="true">
        <span>Year {data[0].year}</span>
        {last > 0 && <span>Year {data[last].year}</span>}
      </div>
    </div>
  );
}
