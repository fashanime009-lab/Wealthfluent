// Calendar months as "YYYY-MM" strings, used by the saved plans.
export const pad = (n) => String(n).padStart(2, "0");
const index = (month) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1;

export const thisMonth = (date = new Date()) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
export const addMonths = (month, n) => {
  const i = index(month) + n;
  return `${Math.floor(i / 12)}-${pad((i % 12) + 1)}`;
};
export const monthsBetween = (from, to) => index(to) - index(from);
export const monthName = (month, style = "long") =>
  new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1).toLocaleDateString("en-GB", { month: style, year: "numeric" });
export const isMonth = (v) => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
