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

// A month's take-home pay and where it goes. `every` is in months.
export const BUDGET = {
  pay: 60000,
  // What last month really came to.
  spent: { need: 35200, want: 13000, save: 7500 },
  items: [
    { kind: "need", name: "Rent", amount: 18000 },
    { kind: "need", name: "Groceries", amount: 8000 },
    { kind: "need", name: "Bills and phone", amount: 4000 },
    { kind: "need", name: "Transport", amount: 3000 },
    { kind: "need", name: "Insurance", amount: 12000, every: 12 },
    { kind: "want", name: "Eating out", amount: 6000 },
    { kind: "want", name: "Shopping", amount: 5000 },
    { kind: "want", name: "Travel", amount: 36000, every: 12 },
    { kind: "want", name: "Subscriptions", amount: 1500 },
    { kind: "save", name: "Investments", amount: 5000 },
    { kind: "save", name: "Emergency fund", amount: 2500 },
  ],
};

// When the budget above is paid, for the Money Calendar. `inMonths` counts
// from this month, so the example always has its heavy month ahead.
export const CALENDAR = {
  payday: 1,
  when: {
    Rent: { day: 5 },
    "Bills and phone": { day: 12 },
    Insurance: { day: 18, inMonths: 4 },
    Travel: { day: 20, inMonths: 9 },
    Subscriptions: { day: 15 },
    Investments: { day: 3 },
    "Emergency fund": { day: 3 },
  },
};
