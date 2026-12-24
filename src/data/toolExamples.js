// The numbers the planning tools open with (or use in their worked
// example), in rupees. The tools, the Tools page and its 3D dial all read
// them from here, so an example always matches the tool it links to. Show
// amounts through exampleAmount().
export const HEALTH_PROFILE = {
  monthlyIncome: 80000,
  monthlyExpenses: 55000,
  totalAssets: 800000,
  totalLiabilities: 200000,
  emergencyFundAmount: 150000,
};

export const DEBTS = [
  { id: "d_cc", name: "Credit Card", balance: 150000, rate: 36, minPayment: 5000 },
  { id: "d_personal", name: "Personal Loan", balance: 300000, rate: 14, minPayment: 8000 },
];
export const DEBT_EXTRA = 10000;

export const GOAL_BUDGET = 30000;
export const GOALS = [
  { id: "wedding", name: "Wedding", targetAmount: 600000, currentAmount: 0, months: 12, importance: 5, riskProfile: "conservative" },
  { id: "emergency", name: "Emergency fund", targetAmount: 150000, currentAmount: 0, months: 12, importance: 4, riskProfile: "conservative" },
  { id: "laptop", name: "New laptop", targetAmount: 120000, currentAmount: 0, months: 12, importance: 4, riskProfile: "conservative" },
];
