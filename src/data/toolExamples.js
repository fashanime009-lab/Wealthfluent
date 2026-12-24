// The numbers the planning tools open with (or use in their worked
// example), in rupees. The tools, the Tools page and its 3D dial all read
// them from here, so an example always matches the tool it links to. Show
// amounts through exampleAmount().
export const HEALTH_PROFILE = {
  monthlyIncome: 80000,
  monthlyExpenses: 55000,
  monthlyDebtPayments: 22500,
  totalAssets: 1400000,
  totalLiabilities: 800000,
  emergencyFundAmount: 150000,
};

export const DEBTS = [
  { id: "d_cc", name: "Credit Card", balance: 150000, rate: 36, minPayment: 5000 },
  { id: "d_personal", name: "Personal Loan", balance: 300000, rate: 14, minPayment: 8000 },
];
export const DEBT_EXTRA = 10000;

export const GOAL_BUDGET = 30000;
// `months` counts the payments left; importance is 3 must have, 2 want, 1 nice to have.
export const GOALS = [
  { id: "wedding", name: "Wedding", target: 600000, saved: 120000, months: 12, importance: 3 },
  { id: "emergency", name: "Emergency fund", target: 150000, saved: 60000, months: 12, importance: 2 },
  { id: "laptop", name: "New laptop", target: 120000, saved: 30000, months: 12, importance: 2 },
];

// Answers are the position of the option chosen, as in riskPlan's QUESTIONS:
// 10 to 15 years, 1 to 3 months of cash, steady, not the main earner, 30%.
export const RISK_TEST = {
  amount: 500000,
  answers: { horizon: 3, cushion: 1, income: 1, people: 1, loss: 3, choices: ["hold", "hold"] },
  holdings: { shares: 350000, bonds: 100000, gold: 30000, cash: 20000 },
};
