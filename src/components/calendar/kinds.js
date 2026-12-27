// The Money Calendar's kinds of date, with the colour of each.
export const KIND = {
  in: { name: "Money in", hint: "Salary, business income, rent you receive.", color: "#0aac23", add: ["Salary", "Bonus", "Rent received"] },
  out: { name: "Bills and spending", hint: "Add the ones that come once or twice a year. Those are the ones that hurt.", color: "#d28e05", add: ["Insurance", "School fees", "Festival spending", "Holiday", "Car service", "Property tax", "Credit card bill", "Loan payment"] },
  save: { name: "Saving and investing", hint: "The day the money should move.", color: "#338ced", add: ["Investments", "Emergency fund", "Pension"] },
};
export const TAX = { name: "Tax date", color: "#e24d8b" };
export const PLANS = { name: "From your plans", color: "#9887ef" };

// The year's towers.
export const REGULAR = "#2f9e77";
export const EXTRA = "#f2c14e";

export const HOW_OFTEN = [
  [1, "monthly"],
  [3, "quarterly"],
  [6, "twice a year"],
  [12, "yearly"],
  [0, "only once"],
];
