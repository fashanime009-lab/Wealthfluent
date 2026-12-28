// What a budget item's name says about it: a loan, an investment, or cash put
// by. It decides which extra details the budget asks for, and which of the
// other tools the item goes to.
const LOAN = /\b(loans?|emis?|mortgage|debts?|credit cards?)\b/i;
const RENT = /\brent\b/i;
const INVESTING = /\b(invest\w*|sips?|mutual funds?|index funds?|etfs?|stocks?|shares|equity)\b/i;
const RETIRING = /\b(retire\w*|pension|superannuation|nps|ppf|epf|401\(?k\)?|ira)\b/i;
const EMERGENCY = /\b(emergency|rainy day)\b/i;
const GOLD = /\b(gold|sgb)\b/i;
const BONDS = /\b(bonds?|fds?|rds?|fixed deposits?|recurring deposits?|ppf|epf|nps|pf|debt funds?|pension)\b/i;

export const ASSET_KEYS = ["shares", "bonds", "gold", "cash"];

const loanName = (i) => i.kind !== "save" && LOAN.test(i.name);
/** "Rent or home loan" could be either, until the visitor says what they owe. */
export const maybeLoan = (i) => loanName(i) && RENT.test(i.name) && i.owed === null;
export const isLoan = (i) => loanName(i) && !maybeLoan(i);
/** Paying a loan off faster counts as saving in a budget, but isn't a pot of money. */
export const isExtraDebt = (i) => i.kind === "save" && LOAN.test(i.name) && !BONDS.test(i.name);
export const isEmergency = (i) => i.kind === "save" && !isExtraDebt(i) && EMERGENCY.test(i.name);
export const isInvestment = (i) => i.kind === "save" && !isExtraDebt(i) && !isEmergency(i);
export const isInvesting = (i) => i.kind === "save" && INVESTING.test(i.name) && !isExtraDebt(i);
export const isLongTerm = (i) => isInvesting(i) || (i.kind === "save" && RETIRING.test(i.name) && !isExtraDebt(i));

/** What an investment is held in: the visitor's choice, or a guess from its name. */
export const assetOf = (i) => i.asset ?? (GOLD.test(i.name) ? "gold" : BONDS.test(i.name) ? "bonds" : isLongTerm(i) ? "shares" : "cash");
