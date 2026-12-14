// Personal Goals — a completely independent system from calculators.
// A goal here is something the person explicitly creates (a name, a target
// amount, an optional target date) and grows over time by logging real
// contributions themselves. No calculator output ever becomes a goal.
const STORAGE_KEY = "finaiw-personal-goals";

export const GOAL_CATEGORIES = [
  { id: "savings", label: "Savings" },
  { id: "debt", label: "Debt Payoff" },
  { id: "investment", label: "Investment" },
  { id: "purchase", label: "Big Purchase" },
  { id: "other", label: "Other" },
];

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save(goals) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  window.dispatchEvent(new CustomEvent("finaiw:personal-goals-updated"));
}

export function getPersonalGoals() {
  return load();
}

export function createPersonalGoal({ title, category, targetAmount, startingAmount = 0, targetDate, emoji = null }) {
  const goals = load();
  const goal = {
    id: `goal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title,
    category,
    emoji,
    targetAmount: Number(targetAmount) || 0,
    currentAmount: Number(startingAmount) || 0,
    targetDate: targetDate || null,
    completed: false,
    createdAt: new Date().toISOString(),
    contributions: startingAmount
      ? [{ amount: Number(startingAmount), date: new Date().toISOString(), note: "Starting amount" }]
      : [],
  };
  goals.unshift(goal);
  save(goals);
  return goal;
}

export function addContribution(goalId, amount, note = "") {
  const goals = load();
  const goal = goals.find((g) => g.id === goalId);
  if (!goal) return null;

  goal.currentAmount = Math.max(0, (goal.currentAmount || 0) + Number(amount));
  goal.contributions = [
    ...(goal.contributions || []),
    { amount: Number(amount), date: new Date().toISOString(), note },
  ];
  if (goal.targetAmount > 0 && goal.currentAmount >= goal.targetAmount && !goal.completed) {
    goal.completed = true;
    goal.completedAt = new Date().toISOString();
  }
  save(goals);
  return goal;
}

// Undo one logged entry (by its position in the log) and recompute the
// balance from what's left.
export function removeContribution(goalId, index) {
  const goals = load();
  const goal = goals.find((g) => g.id === goalId);
  if (!goal) return null;
  goal.contributions = (goal.contributions || []).filter((_, i) => i !== index);
  goal.currentAmount = Math.max(
    0,
    goal.contributions.reduce((s, c) => s + (Number(c.amount) || 0), 0)
  );
  if (goal.completed && goal.currentAmount < goal.targetAmount) {
    goal.completed = false;
    goal.completedAt = null;
  }
  save(goals);
  return goal;
}

export function updatePersonalGoal(goalId, updates) {
  const goals = load();
  const idx = goals.findIndex((g) => g.id === goalId);
  if (idx === -1) return null;
  goals[idx] = { ...goals[idx], ...updates };
  save(goals);
  return goals[idx];
}

export function deletePersonalGoal(goalId) {
  save(load().filter((g) => g.id !== goalId));
}

export function completePersonalGoal(goalId) {
  return updatePersonalGoal(goalId, { completed: true, completedAt: new Date().toISOString() });
}

export function reopenPersonalGoal(goalId) {
  return updatePersonalGoal(goalId, { completed: false, completedAt: null });
}
