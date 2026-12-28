// When a financial year starts, by the visitor's currency. Elsewhere it's January.
const STARTS = { INR: 4, GBP: 4, JPY: 4, AUD: 7 };
export const yearStart = (currency) => STARTS[currency] ?? 1;

/** The year a month belongs to, named by the calendar year it starts in. */
export const yearOf = (month, start = 1) => Number(month.slice(0, 4)) - (Number(month.slice(5, 7)) < start ? 1 : 0);
export const firstMonth = (year, start = 1) => `${year}-${String(start).padStart(2, "0")}`;
export const yearLabel = (year, start = 1) => (start === 1 ? String(year) : `${year}–${String(year + 1).slice(2)}`);
