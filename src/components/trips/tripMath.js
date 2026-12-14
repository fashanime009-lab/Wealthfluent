// The maths behind Trips: who paid, everyone's fair share, balances, the
// fewest payments that settle everyone up, and plain-language insights.

const DAY = 864e5;

export const CATEGORIES = [
  { id: "stay", label: "Stay", emoji: "🏨", color: "#2563eb", re: /hotel|hostel|airbnb|stay|room|resort|villa|lodg|homestay|check.?in/i },
  { id: "food", label: "Food", emoji: "🍜", color: "#d97706", re: /food|dinner|lunch|breakfast|brunch|cafe|coffee|restaurant|snack|drink|bar|beer|meal|pizza|chai|dhaba|grocer|zomato|swiggy/i },
  { id: "transport", label: "Transport", emoji: "🚕", color: "#0891b2", re: /taxi|cab|uber|ola|flight|train|bus|fuel|petrol|diesel|toll|metro|ferry|bike|scooter|rental|parking|auto|rickshaw|ticket to|airport/i },
  { id: "activities", label: "Activities", emoji: "🎟️", color: "#7c3aed", re: /ticket|entry|tour|museum|park|trek|dive|scuba|rafting|show|activity|guide|safari|cruise|boat|spa|class/i },
  { id: "shopping", label: "Shopping", emoji: "🛍️", color: "#db2777", re: /shop|souvenir|gift|clothes|market|mall|buy/i },
  { id: "other", label: "Other", emoji: "📦", color: "#64748b", re: null },
];
export const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

// Guess a category from what they typed ("Dinner at Fisherman's Wharf" -> food).
export function guessCategory(title = "") {
  const hit = CATEGORIES.find((c) => c.re && c.re.test(title));
  return hit ? hit.id : "other";
}

export function tripDays(trip) {
  if (!trip.startDate || !trip.endDate) return null;
  return Math.max(1, Math.round((new Date(trip.endDate) - new Date(trip.startDate)) / DAY) + 1);
}

export function dayList(trip) {
  const n = tripDays(trip);
  if (!n || n > 60) return [];
  const start = new Date(trip.startDate);
  return Array.from({ length: n }, (_, i) => new Date(start.getTime() + i * DAY).toISOString().slice(0, 10));
}

// Each person's share of one expense.
export function sharesOf(expense, people) {
  const out = {};
  if (expense.settlement) return out;
  const amt = Number(expense.amount) || 0;
  if (expense.splitMode === "exact" && expense.amounts) {
    for (const [id, v] of Object.entries(expense.amounts)) out[id] = Number(v) || 0;
    return out;
  }
  const among = (expense.among?.length ? expense.among : people.map((p) => p.id)).filter((id) => people.some((p) => p.id === id));
  if (!among.length) return out;
  const each = amt / among.length;
  among.forEach((id) => (out[id] = each));
  return out;
}

export function tripSummary(trip, now = Date.now()) {
  const people = trip.people || [];
  const expenses = (trip.expenses || []).filter((e) => !e.settlement);
  const settlements = (trip.expenses || []).filter((e) => e.settlement);
  const total = expenses.reduce((t, e) => t + (Number(e.amount) || 0), 0);

  const paid = Object.fromEntries(people.map((p) => [p.id, 0]));
  const share = Object.fromEntries(people.map((p) => [p.id, 0]));
  for (const e of expenses) {
    if (paid[e.paidBy] != null) paid[e.paidBy] += Number(e.amount) || 0;
    for (const [id, v] of Object.entries(sharesOf(e, people))) if (share[id] != null) share[id] += v;
  }
  // balance > 0: others owe them; < 0: they owe.
  const balance = Object.fromEntries(people.map((p) => [p.id, paid[p.id] - share[p.id]]));
  for (const s of settlements) {
    if (balance[s.paidBy] != null) balance[s.paidBy] += Number(s.amount) || 0;
    if (balance[s.to] != null) balance[s.to] -= Number(s.amount) || 0;
  }

  const byCat = CATEGORIES.map((c) => ({ ...c, total: expenses.filter((e) => (e.category || "other") === c.id).reduce((t, e) => t + (Number(e.amount) || 0), 0) }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const byDayMap = {};
  for (const e of expenses) {
    const d = (e.date || "").slice(0, 10) || "undated";
    byDayMap[d] = (byDayMap[d] || 0) + (Number(e.amount) || 0);
  }
  const days = dayList(trip);
  const byDay = (days.length ? days : Object.keys(byDayMap).filter((d) => d !== "undated").sort()).map((d) => ({ date: d, total: byDayMap[d] || 0 }));

  const nDays = tripDays(trip);
  const budget = Number(trip.budget) || 0;
  let elapsedPct = null;
  if (trip.startDate && trip.endDate) {
    const s = new Date(trip.startDate).getTime();
    const e = new Date(trip.endDate).getTime() + DAY;
    elapsedPct = Math.min(100, Math.max(0, ((now - s) / (e - s)) * 100));
  }

  return {
    total,
    count: expenses.length,
    paid,
    share,
    balance,
    byCat,
    byDay,
    nDays,
    perPerson: people.length ? total / people.length : total,
    perDay: nDays ? total / nDays : null,
    budget,
    budgetPct: budget ? (total / budget) * 100 : null,
    elapsedPct,
    settlements: settleUp(balance),
    settled: settlements,
  };
}

// Fewest payments: repeatedly match whoever owes most with whoever is owed
// most. (Not always the theoretical minimum, but at most n-1 payments and
// what people expect.)
export function settleUp(balance) {
  const owe = [];
  const get = [];
  for (const [id, v] of Object.entries(balance)) {
    if (v < -0.5) owe.push({ id, v: -v });
    else if (v > 0.5) get.push({ id, v });
  }
  owe.sort((a, b) => b.v - a.v);
  get.sort((a, b) => b.v - a.v);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < owe.length && j < get.length) {
    const amt = Math.min(owe[i].v, get[j].v);
    out.push({ from: owe[i].id, to: get[j].id, amount: Math.round(amt) });
    owe[i].v -= amt;
    get[j].v -= amt;
    if (owe[i].v < 0.5) i++;
    if (get[j].v < 0.5) j++;
  }
  return out.filter((t) => t.amount > 0);
}

// Short, specific observations for the trip page and the PDF.
export function insights(trip, s, fmt, nameOf) {
  const out = [];
  if (!s.count) return out;
  const top = s.byCat[0];
  if (top) out.push({ emoji: top.emoji, text: `${top.label} was the biggest cost: ${fmt(top.total)}, ${Math.round((top.total / s.total) * 100)}% of the trip.` });
  const peak = [...s.byDay].sort((a, b) => b.total - a.total)[0];
  if (peak && peak.total > 0 && s.byDay.length > 1)
    out.push({ emoji: "📅", text: `Priciest day: ${new Date(peak.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })} at ${fmt(peak.total)}.` });
  const big = [...trip.expenses].filter((e) => !e.settlement).sort((a, b) => b.amount - a.amount)[0];
  if (big) out.push({ emoji: "💸", text: `Biggest single spend: ${big.title} (${fmt(big.amount)}).` });
  if (trip.people.length > 1) {
    const payer = [...trip.people].sort((a, b) => s.paid[b.id] - s.paid[a.id])[0];
    if (s.paid[payer.id] > 0) out.push({ emoji: "🙌", text: `${nameOf(payer.id)} paid the most: ${fmt(s.paid[payer.id])} (${Math.round((s.paid[payer.id] / s.total) * 100)}% of everything).` });
  }
  if (s.perDay != null) out.push({ emoji: "🧮", text: `That's ${fmt(s.perDay)} a day${trip.people.length > 1 ? `, or ${fmt(s.perDay / trip.people.length)} per person per day` : ""}.` });
  if (s.budget) {
    if (s.total > s.budget) out.push({ emoji: "⚠️", text: `Over budget by ${fmt(s.total - s.budget)} (${Math.round(s.budgetPct)}% of ${fmt(s.budget)}).` });
    else if (s.elapsedPct != null && s.elapsedPct > 0 && s.elapsedPct < 100 && s.budgetPct > s.elapsedPct + 10)
      out.push({ emoji: "🐢", text: `${Math.round(s.budgetPct)}% of the budget is gone with ${Math.round(s.elapsedPct)}% of the trip done. Slow down a little.` });
    else out.push({ emoji: "✅", text: `${fmt(s.budget - s.total)} left of the ${fmt(s.budget)} budget.` });
  }
  return out;
}

export function dateRange(trip) {
  if (!trip.startDate) return "Dates not set";
  const o = { day: "numeric", month: "short" };
  const a = new Date(trip.startDate);
  const b = trip.endDate ? new Date(trip.endDate) : null;
  if (!b) return a.toLocaleDateString(undefined, { ...o, year: "numeric" });
  return `${a.toLocaleDateString(undefined, o)} – ${b.toLocaleDateString(undefined, { ...o, year: "numeric" })}`;
}

export function tripStatus(trip, now = Date.now()) {
  if (!trip.startDate) return "planning";
  const s = new Date(trip.startDate).getTime();
  const e = new Date(trip.endDate || trip.startDate).getTime() + DAY;
  if (now < s) return "upcoming";
  if (now < e) return "now";
  return "done";
}

export function daysUntil(date, now = Date.now()) {
  return Math.ceil((new Date(date).getTime() - now) / DAY);
}

export function statusText(trip, now = Date.now()) {
  const st = tripStatus(trip, now);
  if (st === "planning") return "Planning";
  if (st === "upcoming") {
    const d = daysUntil(trip.startDate, now);
    return d <= 1 ? "Tomorrow" : `In ${d} days`;
  }
  if (st === "now") {
    const day = Math.floor((now - new Date(trip.startDate).getTime()) / 864e5) + 1;
    const n = dayList(trip).length;
    return n ? `Day ${day} of ${n}` : "On the trip";
  }
  return "Done";
}

