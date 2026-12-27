import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { card, green, ink, muted, panel } from "@/components/plan/styles";
import { daysIn } from "@/services/tools/moneyCalendar";
import { monthName } from "@/services/tools/months";
import { KIND, PLANS, TAX } from "./kinds";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const Dot = ({ color, className = "h-2 w-2" }) => <span className={`flex-none rounded-full ${className}`} style={{ backgroundColor: color }} />;

function Grid({ month, today, events }) {
  const first = (new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1).getDay() + 6) % 7;
  return (
    <div className="grid grid-cols-7 gap-1" aria-hidden="true">
      {WEEK.map((d) => <span key={d} className={`pb-1 text-center text-[11.5px] font-semibold ${muted}`}>{d}</span>)}
      {Array.from({ length: first }, (_, i) => <span key={`gap${i}`} />)}
      {Array.from({ length: daysIn(month) }, (_, i) => i + 1).map((day) => {
        const on = events.filter((e) => e.day === day);
        return (
          <span key={day} className={`flex h-12 flex-col items-center justify-center gap-1 rounded-lg text-[13.5px] tabular-nums ${on.length ? `font-bold ${ink} bg-[#f6f7f3] dark:bg-[#0b1210]` : muted} ${day === today ? "ring-2 ring-[#047857] dark:ring-[#34d399]" : ""}`}>
            {day}
            <span className="flex h-1.5 gap-0.5">{on.slice(0, 4).map((e) => <Dot key={e.id} color={e.color} className="h-1.5 w-1.5" />)}</span>
          </span>
        );
      })}
    </div>
  );
}

function Line({ event, fmt }) {
  return (
    <li className={`flex items-center gap-3 px-3.5 py-2.5 ${panel}`}>
      <span className={`font-mono-tech w-6 flex-none text-right text-[14px] font-semibold tabular-nums ${event.day ? ink : muted}`}>{event.day || "–"}</span>
      <Dot color={event.color} />
      <span className={`min-w-0 flex-1 break-words text-[14px] font-semibold leading-5 ${ink}`}>
        {event.to ? <Link to={event.to} className="underline decoration-current/30 underline-offset-4">{event.name}</Link> : event.name}
      </span>
      {event.amount > 0 && <span className={`font-mono-tech flex-none text-[14px] font-semibold tabular-nums ${event.kind === "in" ? green : ink}`}>{event.kind === "in" ? "+" : ""}{fmt(event.amount)}</span>}
    </li>
  );
}

/** One month: its days, and everything that falls in it. */
export default function MonthView({ data, taxes, plans, now, today, onMove, canBack, canNext, fmt }) {
  const { month, items, income, out, left } = data;
  const events = [
    ...items.map((e) => ({ ...e, name: e.name || "Unnamed", color: KIND[e.kind].color })),
    ...taxes.map((t) => ({ ...t, color: TAX.color })),
    ...plans.map((p) => ({ ...p, day: 0, color: PLANS.color })),
  ].sort((a, b) => (a.day || 99) - (b.day || 99));
  const arrow = `grid h-11 w-11 place-items-center rounded-full border border-[#111814]/12 transition enabled:hover:border-[#047857] disabled:opacity-30 dark:border-[#eef1ec]/15 dark:enabled:hover:border-[#34d399] ${ink}`;
  const dated = events.filter((e) => e.day);
  const loose = events.filter((e) => !e.day);
  const legend = [...new Map(events.map((e) => [e.color, e.kind ? KIND[e.kind].name : e.color === TAX.color ? TAX.name : PLANS.name]))];
  return (
    <section id="month" className={`mt-6 scroll-mt-24 p-5 sm:p-7 ${card}`} aria-labelledby="month-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="month-title" className={`font-display text-[24px] font-bold tracking-[-0.02em] ${ink}`} aria-live="polite">{monthName(month)}</h2>
        <div className="flex gap-2">
          <button type="button" className={arrow} disabled={!canBack} onClick={() => onMove(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
          <button type="button" className={arrow} disabled={!canNext} onClick={() => onMove(1)} aria-label="Next month"><ChevronRight size={18} /></button>
        </div>
      </div>
      {(income > 0 || out > 0) && (
        <p className={`mt-1 text-[14px] leading-6 ${muted}`}>
          {fmt(income)} in, {fmt(out)} out.{" "}
          <strong className={left < -0.5 ? "text-[#b42318] dark:text-[#f3877c]" : green}>{left < -0.5 ? `${fmt(-left)} short` : `${fmt(left)} left`}</strong>
        </p>
      )}
      <div className="mt-5 grid grid-cols-1 items-start gap-6 md:grid-cols-2 lg:gap-10">
        <div>
          <Grid month={month} today={month === now ? today : 0} events={events} />
          <ul className={`mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] ${muted}`}>
            {legend.map(([color, name]) => <li key={color} className="flex items-center gap-1.5"><Dot color={color} />{name}</li>)}
          </ul>
        </div>
        <div>
          {dated.length > 0 && <ul className="space-y-1.5">{dated.map((e) => <Line key={e.id} event={e} fmt={fmt} />)}</ul>}
          {loose.length > 0 && (
            <>
              <p className={`mb-2 text-[13px] font-semibold ${muted} ${dated.length ? "mt-5" : ""}`}>Sometime this month</p>
              <ul className="space-y-1.5">{loose.map((e) => <Line key={e.id} event={e} fmt={fmt} />)}</ul>
            </>
          )}
          {events.length === 0 && <p className={`text-[14px] leading-6 ${muted}`}>Nothing here yet. Add your bills below.</p>}
        </div>
      </div>
    </section>
  );
}
