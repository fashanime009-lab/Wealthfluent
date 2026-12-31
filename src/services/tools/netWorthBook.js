import { defaultFor } from "../../data/calculatorDefaults.js";
import { getItem, removeItem, setItem } from "../../utils/safeStorage.js";
import { assetOf, isEmergency, isExtraDebt, isInvestment, isLoan } from "./budgetItems.js";
import { isMonth } from "./months.js";
import { toCsv } from "./planFiles.js";

// The Net Worth Calculator's list. It lives only in this browser.
//
// book: { items: [{ id, name, amount, group }], log: [{ month, own, owe }] }
//  - group: how fast it turns into cash ("days", "weeks" or "slow"), or "owe"
//  - log: the totals at the end of each month it was edited in, oldest first
const KEY = "finaiw-net-worth";
export const MAX_ROWS = 80;
const MAX_LOG = 600;

export const GROUPS = [
  { id: "days", title: "Cash within days", hint: "Bank balances, deposits, shares and funds.", add: ["Bank accounts", "Fixed deposits", "Funds and shares", "Money lent to someone"] },
  { id: "weeks", title: "Takes a while, or has rules", hint: "Retirement accounts, bonds, gold and savings-type insurance.", add: ["Retirement accounts", "Bonds and savings schemes", "Gold and jewellery", "Insurance (surrender value)", "Car or bike"] },
  { id: "slow", title: "Slow to sell", hint: "Property, a business, art and pension funds.", add: ["Home", "Other property or land", "Share of a business", "Annuity or pension fund"] },
  { id: "owe", title: "What you owe", hint: "The full amount left to pay, not the monthly payment.", add: ["Home loan", "Car loan", "Education loan", "Personal loan", "Credit cards", "Money borrowed", "Tax or bills due"] },
];
const IDS = GROUPS.map((g) => g.id);

const row = (group, name, amount = 0, i = 0) => ({ id: `${group}_${i}`, name, amount, group });
export const newRow = (group, name) => ({ ...row(group, name), id: `${group}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` });

// The sample figures were written in rupees. Scale them by how this currency's
// typical home loan compares with India's (₹50 lakh vs $350,000, from the EMI
// calculator's defaults), so a dollar visitor starts with a realistic home.
export const scaledTo = (currency) => (rupees) => Math.round((rupees * defaultFor("emi", "loan", currency)) / defaultFor("emi", "loan", "INR"));

/** Sample figures, written in rupees and turned into this currency by `scaled`. */
export const exampleBook = (scaled) => ({
  items: [
    row("days", "Bank accounts", scaled(100000), 0),
    row("days", "Fixed deposits", scaled(200000), 1),
    row("days", "Funds and shares", scaled(1300000), 2),
    row("weeks", "Retirement accounts", scaled(1500000), 0),
    row("slow", "Home", scaled(5000000), 0),
    row("owe", "Home loan", scaled(2500000), 0),
  ],
  log: [],
});

/** The usual things, waiting for amounts. */
export const starterBook = () => ({
  items: [row("days", "Bank accounts", 0, 0), row("days", "Funds and shares", 0, 1), row("weeks", "Retirement accounts", 0, 0), row("slow", "Home", 0, 0), row("owe", "Home loan", 0, 0), row("owe", "Credit cards", 0, 1)],
  log: [],
});

/** What a budget knows is owned and owed, or null if it knows of nothing. */
export function bookFromBudget(plan) {
  const items = (plan?.items ?? []).flatMap((i, n) => {
    if (isLoan(i) && i.owed > 0) return [row("owe", i.name, Math.round(i.owed), n)];
    if (!(i.worth > 0) || isExtraDebt(i)) return [];
    if (isEmergency(i)) return [row("days", i.name, Math.round(i.worth), n)];
    if (isInvestment(i)) return [row(["shares", "cash"].includes(assetOf(i)) ? "days" : "weeks", i.name, Math.round(i.worth), n)];
    return [];
  });
  if (!items.length) return null;
  const has = (group) => items.some((i) => i.group === group);
  // Room for what a budget wouldn't list.
  const rest = [row("days", "Bank accounts", 0, "bank"), ...(has("weeks") ? [] : [row("weeks", "Retirement accounts", 0, "ret")]), row("slow", "Home", 0, "home")];
  return { items: [...items, ...rest], log: [] };
}

const amount = (v) => (Number.isFinite(Number(v)) ? Math.min(1e13, Math.max(0, Number(v))) : 0);

export function totalsOf(items) {
  const sum = (group) => items.reduce((total, i) => (i.group === group ? total + i.amount : total), 0);
  const [days, weeks, slow, owe] = IDS.map(sum);
  const own = days + weeks + slow;
  return { days, weeks, slow, own, owe, net: own - owe };
}

/** The book with this month's totals written into its log. */
export function withMonth(book, month) {
  const { own, owe } = totalsOf(book.items);
  const others = book.log.filter((e) => e.month !== month);
  if (!(own > 0) && !(owe > 0)) return { ...book, log: others };
  return { ...book, log: [...others, { month, own, owe }].sort((a, b) => a.month.localeCompare(b.month)).slice(-MAX_LOG) };
}

export function loadBook() {
  let raw;
  try {
    raw = JSON.parse(getItem(KEY));
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.items)) return null;
  const seen = new Set();
  return {
    items: raw.items
      .filter((i) => i && IDS.includes(i.group))
      .slice(0, MAX_ROWS)
      .map((i, n) => ({ id: String(i.id ?? `r_${n}`), name: typeof i.name === "string" ? i.name : "", amount: amount(i.amount), group: i.group }))
      .filter((i) => !seen.has(i.id) && seen.add(i.id)),
    log: (Array.isArray(raw.log) ? raw.log : [])
      .filter((e) => e && isMonth(e.month))
      .map((e) => ({ month: e.month, own: amount(e.own), owe: amount(e.owe) }))
      .sort((a, b) => a.month.localeCompare(b.month)),
  };
}
export const saveBook = (book) => setItem(KEY, JSON.stringify({ version: 1, ...book }));
export const deleteBook = () => removeItem(KEY);

const HOME = /\b(home|house|flat|apartment|mortgage)\b/i;
/** Net worth leaving out the home and its loan, or null when there's no home. */
export function withoutHome(items) {
  const home = items.filter((i) => HOME.test(i.name) && i.amount > 0);
  return home.some((i) => i.group === "slow") ? totalsOf(items.filter((i) => !home.includes(i))).net : null;
}

export function bookCsv(book) {
  const names = Object.fromEntries(GROUPS.map((g) => [g.id, g.title]));
  const { own, owe, net } = totalsOf(book.items);
  return toCsv([
    ["Item", "Group", "Amount"],
    ...book.items.filter((i) => i.amount > 0).map((i) => [i.name || "Unnamed", names[i.group], i.amount]),
    ["What you own", "", own],
    ["What you owe", "", owe],
    ["Net worth", "", net],
    ...(book.log.length ? [[], ["Month", "Own", "Owe", "Net worth"], ...book.log.map((e) => [e.month, e.own, e.owe, e.own - e.owe])] : []),
  ]);
}
