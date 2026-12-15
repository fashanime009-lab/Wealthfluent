import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Printer, X } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { CAT, dateRange, dayList, insights, sharesOf, tripSummary } from "./tripMath";

// The trip report: a designed, multi-page A4 document. Shown as a preview
// on screen; "Save as PDF" opens the browser's print dialog, where the
// print stylesheet (index.css, .print-root) hides the rest of the site, so
// the PDF keeps real, sharp text instead of a blurry screenshot.

const ink = "#111814";

function Donut({ cats, total }) {
  const r = 52;
  const C = 2 * Math.PI * r;
  const lens = cats.map((c) => (c.total / total) * C);
  const starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <svg viewBox="0 0 140 140" width="140" height="140" aria-hidden="true">
      <circle cx="70" cy="70" r={r} fill="none" stroke="#eef1ec" strokeWidth="20" />
      {cats.map((c, i) => (
        <circle key={c.id} cx="70" cy="70" r={r} fill="none" stroke={c.color} strokeWidth="20" strokeDasharray={`${lens[i]} ${C - lens[i]}`} strokeDashoffset={-starts[i]} transform="rotate(-90 70 70)" />
      ))}
      <text x="70" y="66" textAnchor="middle" fontSize="10" fill="#6b7280">
        {cats.length} categories
      </text>
      <text x="70" y="82" textAnchor="middle" fontSize="11" fontWeight="700" fill={ink}>
        {cats[0] ? `${Math.round((cats[0].total / total) * 100)}% ${cats[0].label}` : ""}
      </text>
    </svg>
  );
}

function Page({ children, n, of, trip }) {
  return (
    <section className="report-page mx-auto mb-8 flex w-full max-w-[794px] flex-col bg-[#ffffff] text-[#111814] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)]" style={{ minHeight: 1123 }}>
      <div className="flex-1">{children}</div>
      <footer className="flex items-center justify-between border-t border-[#e5e7eb] px-10 py-4 text-[10.5px] text-[#6b7280]">
        <span>
          <strong className="text-[#111814]">FIN</strong>
          <strong className="text-[#047857]">AIW</strong> Trips · {trip.name}
        </span>
        <a href="https://www.finaiw.com/trips" className="font-semibold text-[#047857] no-underline">
          Plan and split your next trip free · finaiw.com/trips
        </a>
        <span>
          Page {n} of {of}
        </span>
      </footer>
    </section>
  );
}

const H = ({ children }) => <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#047857]">{children}</h2>;

export default function TripReport({ trip, onClose }) {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency);
  const s = useMemo(() => tripSummary(trip), [trip]);
  const nameOf = (id) => trip.people.find((p) => p.id === id)?.name ?? "—";
  const colorOf = (id) => trip.people.find((p) => p.id === id)?.color ?? "#94a3b8";
  const tips = insights(trip, s, fmt, nameOf);
  const group = trip.people.length > 1;
  const days = dayList(trip);
  const expenses = trip.expenses.filter((e) => !e.settlement).sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  const maxDay = Math.max(1, ...s.byDay.map((d) => d.total));
  const generated = useMemo(() => new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }), []);

  const hasPlan = trip.plan.length > 0;
  const pages = 1 + (group || hasPlan ? 1 : 0) + (expenses.length ? 1 : 0);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = `${trip.name} – trip report – FINAIW`;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.title = prevTitle;
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [trip.name, onClose]);

  const p2 = group || hasPlan;
  const nLedger = 1 + (p2 ? 1 : 0) + 1;

  return createPortal(
    <div className="print-root fixed inset-0 z-[160] overflow-y-auto bg-[#2b322e]" role="dialog" aria-modal="true" aria-label="Trip report">
      <div className="print-toolbar sticky top-0 z-10 flex items-center gap-3 bg-[#1b211e]/95 px-4 py-3 text-white backdrop-blur sm:px-6">
        <p className="flex-1 text-[13px] text-white/70">
          <strong className="text-white">Trip report</strong>
          <span className="hidden sm:inline"> · In the print window, pick “Save as PDF” as the destination.</span>
        </p>
        <button type="button" onClick={() => window.print()} className="inline-flex h-10 items-center gap-2 rounded-full bg-[#34d399] px-5 text-[13.5px] font-bold text-[#052e22] transition hover:bg-[#6ee7b7]">
          <Printer size={16} /> Save as PDF
        </button>
        <button type="button" onClick={onClose} aria-label="Close report" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 hover:bg-white/20">
          <X size={18} />
        </button>
      </div>

      <div className="report-body px-3 py-8 sm:px-6">
        {/* page 1: cover + overview */}
        <Page n={1} of={pages} trip={trip}>
          <div className="relative overflow-hidden bg-[#052e22] px-10 pb-10 pt-9 text-white" style={{ background: "radial-gradient(520px 320px at 85% 10%, #0d5a40 0%, #052e22 70%)" }}>
            <div className="flex items-center justify-between text-[11px] tracking-[0.14em] text-white/60">
              <span className="font-bold">
                FIN<span className="text-[#34d399]">AIW</span> · TRIP REPORT
              </span>
              <span>{generated}</span>
            </div>
            <div className="absolute bottom-8 right-10 text-[96px] leading-none">{trip.emoji}</div>
            <h1 className="mt-10 max-w-[70%] text-[40px] font-extrabold leading-[1.05] tracking-[-0.02em]">{trip.name}</h1>
            <p className="mt-2 text-[14px] text-white/70">
              {trip.destination ? `${trip.destination} · ` : ""}
              {dateRange(trip)}
              {s.nDays ? ` · ${s.nDays} day${s.nDays === 1 ? "" : "s"}` : ""}
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {trip.people.map((p) => (
                <span key={p.id} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 py-1 pl-1 pr-3 text-[12px] font-semibold">
                  <span className="grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold" style={{ background: p.color }}>
                    {p.name.charAt(0).toUpperCase()}
                  </span>
                  {p.name}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3 px-10 pt-8">
            {[
              ["Total spent", fmt(s.total), `${s.count} expenses`],
              group ? ["Per person", fmt(s.perPerson), "fair share"] : ["Expenses", String(s.count), "logged"],
              ["Per day", s.perDay != null ? fmt(s.perDay) : "—", group && s.perDay != null ? `${fmt(s.perDay / trip.people.length)} each` : "average"],
              s.budget ? ["Budget", `${Math.round(s.budgetPct)}%`, `of ${fmt(s.budget)} used`] : ["Budget", "—", "not set"],
            ].map(([k, v, sub]) => (
              <div key={k} className="rounded-2xl bg-[#f4f7f2] p-4">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6b7280]">{k}</p>
                <p className="mt-1.5 font-mono-tech text-[19px] font-semibold tabular-nums">{v}</p>
                <p className="mt-0.5 text-[10.5px] text-[#6b7280]">{sub}</p>
              </div>
            ))}
          </div>
          {s.budget > 0 && (
            <div className="px-10 pt-4">
              <div className="h-2.5 overflow-hidden rounded-full bg-[#eef1ec]">
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, s.budgetPct)}%`, background: s.total > s.budget ? "#ea580c" : "#047857" }} />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-8 px-10 pt-8">
            <div>
              <H>Where the money went</H>
              {s.total > 0 ? (
                <div className="mt-4 flex items-center gap-5">
                  <Donut cats={s.byCat} total={s.total} />
                  <ul className="flex-1 space-y-1.5">
                    {s.byCat.map((c) => (
                      <li key={c.id} className="flex items-center gap-2 text-[12px]">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                        <span className="flex-1">
                          {c.emoji} {c.label}
                        </span>
                        <span className="font-mono-tech tabular-nums">{fmt(c.total)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-3 text-[12px] text-[#6b7280]">No expenses yet.</p>
              )}
            </div>
            <div>
              <H>Day by day</H>
              {s.byDay.length > 0 && s.total > 0 ? (
                <div className="mt-4 flex h-[140px] items-end gap-1.5 border-b border-[#e5e7eb] pb-1">
                  {s.byDay.map((d, i) => (
                    <div key={d.date} className="flex h-full flex-1 flex-col justify-end">
                      {d.total === maxDay && <span className="mb-1 text-center font-mono-tech text-[9px] text-[#047857]">{fmt(d.total)}</span>}
                      <div className="rounded-t-[4px]" style={{ height: `${Math.max(d.total ? 3 : 0, (d.total / maxDay) * 85)}%`, background: d.total === maxDay ? "#047857" : "#86efac" }} />
                      {s.byDay.length <= 16 && <span className="mt-1 text-center text-[9px] text-[#6b7280]">D{i + 1}</span>}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-[12px] text-[#6b7280]">Add dates and expenses to see this.</p>
              )}
            </div>
          </div>

          {tips.length > 0 && (
            <div className="px-10 pt-8">
              <H>Smart notes</H>
              <ul className="mt-3 grid grid-cols-2 gap-2.5">
                {tips.map((t, i) => (
                  <li key={i} className="flex gap-2.5 rounded-2xl border border-[#e5e7eb] p-3.5 text-[12px] leading-[1.55]">
                    <span className="text-[16px]">{t.emoji}</span>
                    <span>{t.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="h-8" />
        </Page>

        {/* page 2: split + plan */}
        {(group || hasPlan) && (
          <Page n={2} of={pages} trip={trip}>
            {group && (
              <div className="px-10 pt-10">
                <H>Who paid, and everyone's fair share</H>
                <table className="mt-4 w-full text-[12.5px]">
                  <thead>
                    <tr className="border-b border-[#e5e7eb] text-left text-[10.5px] uppercase tracking-[0.08em] text-[#6b7280]">
                      <th className="py-2 font-semibold">Person</th>
                      <th className="py-2 text-right font-semibold">Paid</th>
                      <th className="py-2 text-right font-semibold">Fair share</th>
                      <th className="py-2 text-right font-semibold">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trip.people.map((p) => {
                      const b = s.balance[p.id];
                      return (
                        <tr key={p.id} className="border-b border-[#f1f5f9]">
                          <td className="py-2.5">
                            <span className="inline-flex items-center gap-2 font-semibold">
                              <span className="grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: p.color }}>
                                {p.name.charAt(0).toUpperCase()}
                              </span>
                              {p.name}
                            </span>
                          </td>
                          <td className="py-2.5 text-right font-mono-tech tabular-nums">{fmt(s.paid[p.id])}</td>
                          <td className="py-2.5 text-right font-mono-tech tabular-nums">{fmt(s.share[p.id])}</td>
                          <td className={`py-2.5 text-right font-mono-tech font-semibold tabular-nums ${b > 0.5 ? "text-[#047857]" : b < -0.5 ? "text-[#c2410c]" : "text-[#6b7280]"}`}>
                            {Math.abs(b) < 0.5 ? "settled" : `${b > 0 ? "gets " : "owes "}${fmt(Math.abs(b))}`}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <div className="mt-8">
                  <H>Settle up</H>
                  {s.settlements.length ? (
                    <>
                      <p className="mt-1 text-[11.5px] text-[#6b7280]">
                        {s.settlements.length} payment{s.settlements.length === 1 ? "" : "s"} square everyone up.
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2.5">
                        {s.settlements.map((t) => (
                          <div key={`${t.from}-${t.to}`} className="flex items-center gap-3 rounded-2xl bg-[#f4f7f2] p-3.5">
                            <span className="grid h-8 w-8 place-items-center rounded-full text-[12px] font-bold text-white" style={{ background: colorOf(t.from) }}>
                              {nameOf(t.from).charAt(0)}
                            </span>
                            <span className="flex-1 text-[12.5px]">
                              <strong>{nameOf(t.from)}</strong> pays <strong>{nameOf(t.to)}</strong>
                            </span>
                            <span className="font-mono-tech text-[15px] font-semibold tabular-nums">{fmt(t.amount)}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="mt-3 rounded-2xl bg-[#ecfdf5] p-4 text-[13px] font-semibold text-[#047857]">Everyone is settled up ✓</p>
                  )}
                  {s.settled.length > 0 && (
                    <p className="mt-3 text-[11px] text-[#6b7280]">
                      Already paid: {s.settled.map((x) => `${nameOf(x.paidBy)} → ${nameOf(x.to)} ${fmt(x.amount)}`).join(" · ")}
                    </p>
                  )}
                </div>
              </div>
            )}

            {hasPlan && (
              <div className="px-10 pt-10">
                <H>Itinerary</H>
                <div className="mt-4 space-y-4">
                  {(days.length ? days : [...new Set(trip.plan.map((x) => x.date || ""))].sort()).map((d, i) => {
                    const items = trip.plan.filter((x) => (x.date || "") === d).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
                    if (!items.length) return null;
                    return (
                      <div key={d || "any"} className="flex gap-5">
                        <div className="w-20 flex-shrink-0 pt-0.5">
                          <p className="text-[13px] font-bold">{d ? `Day ${days.length ? i + 1 : ""}` : "Any day"}</p>
                          {d && <p className="text-[10.5px] text-[#6b7280]">{new Date(d).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}</p>}
                        </div>
                        <ul className="flex-1 space-y-1.5 border-l-2 border-[#d1fae5] pl-4">
                          {items.map((it) => (
                            <li key={it.id} className="flex items-baseline gap-2 text-[12px]">
                              <span className="w-11 flex-shrink-0 font-mono-tech text-[11px] text-[#047857]">{it.time || "—"}</span>
                              <span className="flex-1">
                                <strong>{it.title}</strong>
                                {(it.place || it.note) && <span className="text-[#6b7280]"> · {[it.place, it.note].filter(Boolean).join(" · ")}</span>}
                              </span>
                              {it.cost > 0 && <span className="font-mono-tech tabular-nums text-[#6b7280]">{fmt(it.cost)}</span>}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="h-8" />
          </Page>
        )}

        {/* page 3: ledger */}
        {expenses.length > 0 && (
          <Page n={nLedger} of={pages} trip={trip}>
            <div className="px-10 pt-10">
              <H>Every expense</H>
              <table className="mt-4 w-full text-[11.5px]">
                <thead>
                  <tr className="border-b border-[#e5e7eb] text-left text-[10px] uppercase tracking-[0.08em] text-[#6b7280]">
                    <th className="py-2 font-semibold">Date</th>
                    <th className="py-2 font-semibold">Item</th>
                    {group && <th className="py-2 font-semibold">Paid by</th>}
                    {group && <th className="py-2 font-semibold">Split</th>}
                    <th className="py-2 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((e) => {
                    const c = CAT[e.category] || CAT.other;
                    const sh = Object.keys(sharesOf(e, trip.people));
                    return (
                      <tr key={e.id} className="border-b border-[#f1f5f9] align-top">
                        <td className="whitespace-nowrap py-2 pr-3 text-[#6b7280]">{e.date ? new Date(e.date).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "—"}</td>
                        <td className="py-2 pr-3">
                          <span className="mr-1">{c.emoji}</span>
                          <strong>{e.title}</strong>
                          <span className="ml-1.5 text-[10px] text-[#6b7280]">{c.label}</span>
                        </td>
                        {group && <td className="py-2 pr-3">{nameOf(e.paidBy)}</td>}
                        {group && (
                          <td className="py-2 pr-3 text-[#6b7280]">
                            {e.splitMode === "exact" ? "custom" : sh.length === trip.people.length ? "everyone" : sh.map(nameOf).join(", ")}
                          </td>
                        )}
                        <td className="py-2 text-right font-mono-tech font-semibold tabular-nums">{fmt(e.amount)}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={group ? 4 : 2} className="pt-3 text-right text-[11px] font-bold uppercase tracking-[0.08em] text-[#6b7280]">
                      Total
                    </td>
                    <td className="pt-3 text-right font-mono-tech text-[14px] font-bold tabular-nums">{fmt(s.total)}</td>
                  </tr>
                </tfoot>
              </table>
              <a
                href="https://www.finaiw.com/trips"
                className="mt-10 flex items-center justify-between gap-6 rounded-2xl bg-[#052e22] px-7 py-5 text-[#eef1ec] no-underline"
              >
                <span>
                  <span className="block text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#34d399]">Next trip?</span>
                  <span className="mt-1 block text-[15px] font-bold">Plan the days, log spending and split it fairly, free.</span>
                  <span className="mt-0.5 block text-[11.5px] text-[#eef1ec]/65">No sign-up. Works for solo trips and groups. Makes a report like this one.</span>
                </span>
                <span className="flex-none rounded-full bg-[#34d399] px-4 py-2 text-[12px] font-bold text-[#052e22]">finaiw.com/trips</span>
              </a>
              <p className="mt-6 text-[10.5px] leading-relaxed text-[#9ca3af]">
                Made with FINAIW Trips on {generated}. Amounts as entered; everything was calculated in the browser and nothing was uploaded.
              </p>
            </div>
          </Page>
        )}
      </div>
    </div>,
    document.body
  );
}
