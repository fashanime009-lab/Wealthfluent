// The Money Calendar's kinds of date, with the colour of each on the dark board.
export const KIND = {
  in: { name: "Money in", color: "#34d399", add: ["Salary", "Bonus", "Rent received"] },
  out: { name: "Bill or spending", color: "#f2a33c", add: ["Rent", "Loan payment", "Credit card bill", "Bills and phone", "Insurance", "School fees", "Festival spending", "Holiday", "Car service", "Property tax", "Groceries"] },
  save: { name: "Saving", color: "#5aa9f8", add: ["Investments", "Emergency fund", "Pension"] },
};
export const TAX_COLOR = "#f07aa9";
export const PLAN_COLOR = "#a99bf5";
export const PAID_COLOR = "#6b7c74";

export const HOW_OFTEN = [
  [1, "Every month"],
  [3, "Every 3 months"],
  [6, "Every 6 months"],
  [12, "Every year"],
  [0, "Only once"],
];
export const oftenName = (every) => HOW_OFTEN.find(([v]) => v === every)[1].toLowerCase();
