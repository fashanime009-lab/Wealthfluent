// Plain maths behind the Goals page: what's left, how many months to the
// target date, what that needs per month, and the pace the person is
// actually saving at (from the contributions they logged). Nothing here
// is a forecast of returns: it's only their own numbers.

const DAY = 24 * 60 * 60 * 1000;
const MONTH = 30.44 * DAY;

export const GOAL_TEMPLATES = [
  { id: "emergency", emoji: "🛟", title: "Emergency fund", category: "savings", hint: "3 to 6 months of expenses" },
  { id: "home", emoji: "🏠", title: "Home down payment", category: "purchase", hint: "Usually 10 to 20% of the price" },
  { id: "trip", emoji: "✈️", title: "Dream trip", category: "purchase", hint: "Flights, stay and spending money" },
  { id: "car", emoji: "🚗", title: "New car", category: "purchase", hint: "Pay cash or a bigger down payment" },
  { id: "wedding", emoji: "💍", title: "Wedding", category: "savings", hint: "Venue, clothes, guests" },
  { id: "education", emoji: "🎓", title: "Education", category: "investment", hint: "Course fees or a child's college" },
  { id: "debt", emoji: "💳", title: "Pay off a debt", category: "debt", hint: "Card, personal or education loan" },
  { id: "retire", emoji: "🌴", title: "Retire early", category: "investment", hint: "A first milestone toward it" },
];

const CATEGORY_EMOJI = { savings: "💰", debt: "💳", investment: "📈", purchase: "🛍️", other: "🎯" };

export function goalEmoji(goal) {
  return goal.emoji || CATEGORY_EMOJI[goal.category] || "🎯";
}

export function goalStats(goal, now = Date.now()) {
  const target = Number(goal.targetAmount) || 0;
  const saved = Math.max(0, Number(goal.currentAmount) || 0);
  const remaining = Math.max(0, target - saved);
  const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;

  const created = new Date(goal.createdAt || now).getTime();
  const ageMonths = Math.max(0, (now - created) / MONTH);

  // What they've added since creating the goal (the starting amount isn't
  // "pace", it was already there).
  const added = (goal.contributions || [])
    .filter((c) => c.note !== "Starting amount")
    .reduce((s, c) => s + (Number(c.amount) || 0), 0);
  const pace = ageMonths >= 1 ? added / ageMonths : null; // per month

  const monthsLeft = goal.targetDate ? (new Date(goal.targetDate).getTime() - now) / MONTH : null;
  const needPerMonth = monthsLeft != null && remaining > 0 ? remaining / Math.max(monthsLeft, 1) : 0;

  let status;
  if (goal.completed || remaining === 0) status = "done";
  else if (monthsLeft != null && monthsLeft <= 0) status = "overdue";
  else if (monthsLeft == null) status = "nodate";
  else if (pace == null) status = "new";
  else if (pace >= needPerMonth * 0.98) status = "ontrack";
  else status = "behind";

  // At the current pace, when would they get there?
  const finishInMonths = pace && pace > 0 && remaining > 0 ? remaining / pace : null;
  const finishDate = finishInMonths != null ? new Date(now + finishInMonths * MONTH) : null;

  const nextMilestone = [25, 50, 75, 100].find((m) => pct < m) ?? null;

  return { target, saved, remaining, pct, pace, monthsLeft, needPerMonth, status, finishDate, nextMilestone, ageMonths };
}

export const STATUS = {
  done: { label: "Reached", tone: "green" },
  ontrack: { label: "On track", tone: "green" },
  behind: { label: "Behind", tone: "amber" },
  overdue: { label: "Past date", tone: "red" },
  nodate: { label: "No date", tone: "grey" },
  new: { label: "Just started", tone: "grey" },
};

export function monthLabel(date) {
  return new Date(date).toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

export function monthsText(m) {
  if (m == null) return "";
  const r = Math.max(0, Math.round(m));
  if (r < 1) return "this month";
  if (r < 12) return `${r} month${r === 1 ? "" : "s"}`;
  const y = Math.floor(r / 12);
  const mo = r % 12;
  return `${y} yr${y === 1 ? "" : "s"}${mo ? ` ${mo} mo` : ""}`;
}

// Balance over time from the contribution log, for the little chart.
export function balanceSeries(goal) {
  let total = 0;
  const pts = (goal.contributions || [])
    .map((c) => ({ t: new Date(c.date).getTime(), a: Number(c.amount) || 0 }))
    .sort((x, y) => x.t - y.t)
    .map((c) => {
      total = Math.max(0, total + c.a);
      return { t: c.t, v: total };
    });
  const start = new Date(goal.createdAt || Date.now()).getTime();
  if (!pts.length || pts[0].t > start) pts.unshift({ t: start, v: 0 });
  pts.push({ t: Date.now(), v: Math.max(0, Number(goal.currentAmount) || 0) });
  return pts;
}

export const TONE_PILL = {
  green: "bg-[#047857]/10 text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]",
  amber: "bg-[#d6a52a]/15 text-[#8a6410] dark:bg-[#f2c94c]/12 dark:text-[#f2c94c]",
  red: "bg-[#9a3412]/10 text-[#9a3412] dark:bg-[#fb923c]/12 dark:text-[#fb923c]",
  grey: "bg-[#111814]/[0.06] text-[#111814]/60 dark:bg-[#eef1ec]/8 dark:text-[#eef1ec]/55",
};

// One line that says what matters most about this goal right now.
export function goalLine(goal, s, fmt) {
  if (s.status === "done") return goal.completedAt ? `Reached in ${monthLabel(goal.completedAt)}` : "Reached";
  if (s.status === "overdue") return `Date passed · ${fmt(s.remaining)} still to go`;
  if (s.status === "nodate")
    return s.finishDate ? `At your pace, done by ${monthLabel(s.finishDate)}` : `${fmt(s.remaining)} to go · add a date for a monthly target`;
  if (s.status === "behind") return `Needs ${fmt(s.needPerMonth)}/mo · you're adding ${fmt(s.pace)}/mo`;
  return `${fmt(s.needPerMonth)}/mo for ${monthsText(s.monthsLeft)}`;
}

export function monthsUntilDate(date, now = Date.now()) {
  return date ? (new Date(date).getTime() - now) / MONTH : null;
}
