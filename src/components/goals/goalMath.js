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

// ---------------------------------------------------------------- page-wide

const isStart = (c) => c.note === "Starting amount";

function monthStart(now) {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

// This month's share for every dated goal: what was left at the start of
// the month, spread over the months that were left then. Logged = what has
// gone in since the 1st.
export function monthPlan(goals, now = Date.now()) {
  const m0 = monthStart(now);
  return goals
    .filter((g) => !g.completed && g.targetDate)
    .map((g) => {
      const s = goalStats(g, now);
      const logged = (g.contributions || [])
        .filter((c) => !isStart(c) && new Date(c.date).getTime() >= m0)
        .reduce((t, c) => t + (Number(c.amount) || 0), 0);
      const remainingThen = s.remaining + Math.max(0, logged);
      const monthsThen = (new Date(g.targetDate).getTime() - m0) / MONTH;
      if (monthsThen <= 0 || remainingThen <= 0) return null;
      const share = remainingThen / Math.max(monthsThen, 1);
      return { goal: g, share, logged: Math.max(0, logged), left: Math.max(0, share - Math.max(0, logged)) };
    })
    .filter(Boolean)
    .sort((a, b) => b.left - a.left);
}

// Months in a row (up to this month, or last month if nothing yet this
// month) with at least one deposit to any goal.
export function savingStreak(goals, now = Date.now()) {
  const months = new Set(
    goals
      .flatMap((g) => g.contributions || [])
      .filter((c) => !isStart(c) && Number(c.amount) > 0)
      .map((c) => {
        const d = new Date(c.date);
        return d.getFullYear() * 12 + d.getMonth();
      })
  );
  const d = new Date(now);
  let k = d.getFullYear() * 12 + d.getMonth();
  if (!months.has(k)) k -= 1;
  let n = 0;
  while (months.has(k)) {
    n += 1;
    k -= 1;
  }
  return { months: n, thisMonth: months.has(d.getFullYear() * 12 + d.getMonth()) };
}

export function milestones(goals, streak) {
  const deposits = goals.flatMap((g) => (g.contributions || []).filter((c) => !isStart(c) && Number(c.amount) > 0));
  const best = Math.max(0, ...goals.map((g) => goalStats(g).pct));
  return [
    { id: "first", emoji: "🌱", label: "First goal", done: goals.length > 0 },
    { id: "log", emoji: "✍️", label: "First deposit", done: deposits.length > 0 },
    { id: "half", emoji: "⛰️", label: "Halfway on a goal", done: best >= 50 },
    { id: "streak3", emoji: "🔥", label: "3-month streak", done: streak.months >= 3 },
    { id: "reached", emoji: "🏆", label: "Goal reached", done: goals.some((g) => g.completed) },
    { id: "streak12", emoji: "💎", label: "12-month streak", done: streak.months >= 12 },
  ];
}

export function recentActivity(goals, n = 6) {
  return goals
    .flatMap((g) => (g.contributions || []).map((c) => ({ ...c, goal: g })))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, n);
}

export function relativeDay(date, now = Date.now()) {
  const days = Math.floor((now - new Date(date).getTime()) / DAY);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return monthLabel(date);
}

// Finish date if they saved `perMonth` from now on.
export function finishAt(goal, perMonth, now = Date.now()) {
  const s = goalStats(goal, now);
  if (s.remaining <= 0) return { months: 0, date: new Date(now) };
  if (!perMonth || perMonth <= 0) return null;
  const months = s.remaining / perMonth;
  return { months, date: new Date(now + months * MONTH) };
}
