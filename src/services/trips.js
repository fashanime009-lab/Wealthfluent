// Trips — plan a trip, log what everyone spends, and split it fairly.
// Everything lives in this browser only (localStorage), like Goals.
const STORAGE_KEY = "finaiw-trips";
const EVENT = "finaiw:trips-updated";

export const PERSON_COLORS = ["#047857", "#d97706", "#2563eb", "#db2777", "#7c3aed", "#0891b2", "#65a30d", "#dc2626"];

const uid = (p) => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function save(trips) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  window.dispatchEvent(new CustomEvent(EVENT));
}

function mutate(tripId, fn) {
  const trips = load();
  const t = trips.find((x) => x.id === tripId);
  if (!t) return null;
  fn(t);
  t.updatedAt = new Date().toISOString();
  save(trips);
  return t;
}

export const TRIPS_EVENT = EVENT;
export const getTrips = load;
export const getTrip = (id) => load().find((t) => t.id === id) || null;

export function createTrip({ name, emoji, destination, startDate, endDate, budget, people }) {
  const trips = load();
  const trip = {
    id: uid("trip"),
    name,
    emoji: emoji || "✈️",
    destination: destination || "",
    startDate: startDate || null,
    endDate: endDate || null,
    budget: Number(budget) || 0,
    people: (people?.length ? people : ["You"]).map((name, i) => ({ id: uid("p"), name, color: PERSON_COLORS[i % PERSON_COLORS.length] })),
    expenses: [],
    plan: [],
    goalId: null,
    createdAt: new Date().toISOString(),
  };
  trips.unshift(trip);
  save(trips);
  return trip;
}

export function updateTrip(tripId, patch) {
  return mutate(tripId, (t) => Object.assign(t, patch));
}

export function deleteTrip(tripId) {
  save(load().filter((t) => t.id !== tripId));
}

// People: names can be edited; someone who already appears in an expense
// can't be removed (it would break the split), so the caller checks first.
export function setPeople(tripId, people) {
  return mutate(tripId, (t) => {
    t.people = people.map((p, i) => ({ id: p.id || uid("p"), name: p.name, color: p.color || PERSON_COLORS[i % PERSON_COLORS.length] }));
  });
}

export function saveExpense(tripId, expense) {
  return mutate(tripId, (t) => {
    const e = { ...expense, amount: Number(expense.amount) || 0 };
    if (e.id) t.expenses = t.expenses.map((x) => (x.id === e.id ? e : x));
    else t.expenses.push({ ...e, id: uid("e"), createdAt: new Date().toISOString() });
  });
}

export function deleteExpense(tripId, expenseId) {
  return mutate(tripId, (t) => {
    t.expenses = t.expenses.filter((x) => x.id !== expenseId);
  });
}

// A settle-up payment is stored as a special expense: `from` paid `to`.
export function recordSettlement(tripId, { from, to, amount }) {
  return mutate(tripId, (t) => {
    t.expenses.push({
      id: uid("s"),
      settlement: true,
      title: "Settle up",
      paidBy: from,
      to,
      amount: Math.round(Number(amount) * 100) / 100,
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    });
  });
}

export function savePlanItem(tripId, item) {
  return mutate(tripId, (t) => {
    const it = { ...item, cost: Number(item.cost) || 0 };
    if (it.id) t.plan = t.plan.map((x) => (x.id === it.id ? it : x));
    else t.plan.push({ ...it, id: uid("i") });
  });
}

export function deletePlanItem(tripId, itemId) {
  return mutate(tripId, (t) => {
    t.plan = t.plan.filter((x) => x.id !== itemId);
  });
}

export function togglePlanItem(tripId, itemId) {
  return mutate(tripId, (t) => {
    t.plan = t.plan.map((x) => (x.id === itemId ? { ...x, done: !x.done } : x));
  });
}
