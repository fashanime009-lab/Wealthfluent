// Financial Profile — a one-time (editable) snapshot of real numbers the
// person enters about their actual finances: income, expenses, assets,
// liabilities, emergency fund. This is what "overall financial status"
// is computed from — not an aggregation of goals or calculator outputs.
const STORAGE_KEY = "finaiw-financial-profile";

export function getFinancialProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Every saved profile is also kept as that month's checkup, so the score can
// be followed over time. Saving twice in a month replaces the first.
const CHECKUPS_KEY = "finaiw-health-checkups";
const AMOUNTS = ["monthlyIncome", "monthlyExpenses", "monthlyDebtPayments", "totalAssets", "totalLiabilities", "emergencyFundAmount"];
const MAX_CHECKUPS = 60;

export const amountsOf = (profile) =>
  Object.fromEntries(AMOUNTS.map((key) => [key, Math.max(0, Number.isFinite(Number(profile?.[key])) ? Number(profile[key]) : 0)]));
const monthOf = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
const checkupOf = (profile, date) => ({ month: monthOf(date), ...amountsOf(profile) });

/** Saved checkups, oldest first: [{ month: "YYYY-MM", ...amounts }]. */
export function getCheckups() {
  try {
    const list = JSON.parse(localStorage.getItem(CHECKUPS_KEY));
    if (Array.isArray(list)) {
      return list
        .filter((c) => c && /^\d{4}-(0[1-9]|1[0-2])$/.test(c.month))
        .map((c) => ({ month: c.month, ...amountsOf(c) }))
        .sort((a, b) => a.month.localeCompare(b.month));
    }
  } catch {
    // Unreadable: start again from the profile below.
  }
  // Profiles saved before checkups were kept count as the first one.
  const profile = getFinancialProfile();
  const saved = profile && new Date(profile.updatedAt);
  return saved && !Number.isNaN(saved.getTime()) ? [checkupOf(profile, saved)] : [];
}

export function removeCheckup(month) {
  const left = getCheckups().filter((c) => c.month !== month);
  try {
    localStorage.setItem(CHECKUPS_KEY, JSON.stringify(left));
  } catch {
    // Storage is blocked, so there was nothing saved to remove.
  }
  return left;
}

/**
 * Saves over the last profile, keeping anything this form didn't ask for.
 * Returns null if the browser won't store it.
 */
export function saveFinancialProfile(profile) {
  const now = new Date();
  const payload = { ...getFinancialProfile(), ...profile, updatedAt: now.toISOString() };
  try {
    const checkup = checkupOf(payload, now);
    const checkups = [...getCheckups().filter((c) => c.month !== checkup.month), checkup].slice(-MAX_CHECKUPS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    localStorage.setItem(CHECKUPS_KEY, JSON.stringify(checkups));
  } catch {
    return null;
  }
  window.dispatchEvent(new CustomEvent("finaiw:financial-profile-updated"));
  return payload;
}

export function clearFinancialProfile() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(CHECKUPS_KEY);
  window.dispatchEvent(new CustomEvent("finaiw:financial-profile-updated"));
}

/**
 * The score: 0 to 100, 25 points a part, each on a straight line so a small
 * change never costs or earns a jump in points.
 *  - Savings rate:    5 at breaking even, 25 at 20% or more; 0 if overspending
 *  - Emergency fund:  0 at nothing, 25 at 6 months of expenses
 *  - Debt-to-income:  25 at 20% or less, 0 at 50% or more
 *  - Net worth:       0 at nothing, 25 at 3 times a year's income
 *
 * Debt-to-income is monthly loan payments against monthly income, which is
 * what the 20% and 50% marks are meant for. Profiles saved without payments
 * fall back to the balance owed against a year's income, which is harsher on
 * a long loan such as a mortgage.
 */
export function computeFinancialHealth(profile) {
  if (!profile) return null;

  const { monthlyIncome, monthlyExpenses, monthlyDebtPayments, totalAssets, totalLiabilities, emergencyFundAmount } = amountsOf(profile);

  const earns = monthlyIncome > 0;
  const annualIncome = monthlyIncome * 12;
  const netWorth = totalAssets - totalLiabilities;
  const monthlySavings = monthlyIncome - monthlyExpenses;
  const savingsRate = earns ? (monthlySavings / monthlyIncome) * 100 : 0;
  const emergencyMonths = monthlyExpenses > 0 ? emergencyFundAmount / monthlyExpenses : 0;
  const owes = totalLiabilities > 0;
  const usesPayments = owes && monthlyDebtPayments > 0;
  const debtToIncome = !owes || !earns ? 0 : usesPayments ? (monthlyDebtPayments / monthlyIncome) * 100 : (totalLiabilities / annualIncome) * 100;

  const points = (v) => Math.max(0, Math.min(25, v));
  const parts = [
    { key: "savings", label: "Savings Rate", value: `${savingsRate.toFixed(0)}%`, exact: earns && monthlySavings >= 0 ? points(5 + savingsRate) : 0 },
    { key: "emergency", label: "Emergency Fund", value: `${emergencyMonths.toFixed(1)} mo`, exact: points((emergencyMonths / 6) * 25) },
    { key: "debt", label: "Debt-to-Income", value: `${debtToIncome.toFixed(0)}%`, exact: owes && !earns ? 0 : points(((50 - debtToIncome) / 30) * 25) },
    { key: "netWorth", label: "Net Worth", value: null, exact: earns ? points((netWorth / annualIncome / 3) * 25) : 0 },
  ];
  // Each part is rounded before adding up, so the parts shown always sum to
  // the score shown.
  const breakdown = parts.map((p) => ({ ...p, score: Math.round(p.exact), max: 25 }));

  return {
    netWorth,
    monthlySavings,
    savingsRate,
    debtToIncome,
    usesPayments,
    emergencyMonths,
    score: breakdown.reduce((sum, p) => sum + p.score, 0),
    breakdown,
  };
}

// What a score is called, from highest to lowest.
const HEALTH_LEVELS = [
  { label: "Excellent", threshold: 80 },
  { label: "Good", threshold: 60 },
  { label: "Needs Improvement", threshold: 40 },
  { label: "Needs Immediate Attention", threshold: 0 },
];

export function healthLevel(score) {
  return HEALTH_LEVELS.find((l) => score >= l.threshold) ?? HEALTH_LEVELS[HEALTH_LEVELS.length - 1];
}
