// How each part of the score is named and coloured across the checkup.
export const PARTS = {
  savings: { name: "Saving", full: "Save 20% of your income" },
  emergency: { name: "Emergency fund", full: "6 months of spending set aside" },
  debt: { name: "Debt", full: "Loan payments under 20% of income" },
  netWorth: { name: "Net worth", full: "3 times a year's income" },
};

// Strong, on the way, weak. Always shown with the points, never colour alone.
export const partColor = (points) => (points >= 20 ? "#1fa874" : points >= 10 ? "#e0a92e" : "#e2703a");
