import { growSip } from "./sip";

const NONE = new Set();

/**
 * The monthly amount in each year. `raise` is { by: "percent" | "amount",
 * value }, and `skipped` holds the years (2 is the first with a raise) whose
 * raise is missed: the amount stays where it was and carries on from there.
 */
export function stepAmounts({ monthly, raise, years, skipped = NONE }) {
  const list = [];
  let now = monthly;
  for (let year = 1; year <= years; year += 1) {
    if (year > 1 && !skipped.has(year)) now = raise.by === "amount" ? now + raise.value : now * (1 + raise.value / 100);
    list.push(now);
  }
  return list;
}

/**
 * A stepped-up SIP, split into the starting SIP (the same as a flat one) and
 * the raises on top of it. The two always add up to the whole.
 */
export function growStepUp({ monthly, raise, rate, years, skipped }) {
  const amounts = stepAmounts({ monthly, raise, years, skipped });
  const plan = growSip({ rate, years, amounts });
  const flat = growSip({ monthly, rate, years });
  return {
    ...plan,
    amounts,
    flat,
    raises: { invested: plan.invested - flat.invested, value: plan.value - flat.value },
    // The flat SIP that would end with the same money.
    sameAsFlat: flat.value > 0 ? (monthly * plan.value) / flat.value : 0,
  };
}

/** What each year's raise adds by the end, given the others: [{ year, worth }]. */
export function raiseWorth({ skipped = NONE, ...inputs }) {
  const total = (set) => growSip({ rate: inputs.rate, years: inputs.years, amounts: stepAmounts({ ...inputs, skipped: set }) }).value;
  return Array.from({ length: Math.max(0, inputs.years - 1) }, (_, i) => {
    const year = i + 2;
    const without = new Set(skipped).add(year);
    const withIt = new Set(skipped);
    withIt.delete(year);
    return { year, worth: total(withIt) - total(without) };
  });
}

/**
 * The SIP next to monthly pay that rises `rise` percent a year. Each year:
 * { year, pay, sip, share, payRise, sipRise }. `tight` is the first year the
 * SIP goes up by more than the pay does.
 */
export function againstPay({ amounts, pay, rise }) {
  const rows = amounts.map((sip, i) => {
    const now = pay * (1 + rise / 100) ** i;
    return {
      year: i + 1,
      pay: now,
      sip,
      share: sip / now,
      payRise: i ? now - now / (1 + rise / 100) : 0,
      sipRise: i ? sip - amounts[i - 1] : 0,
    };
  });
  return { rows, tight: rows.find((r) => r.sipRise > r.payRise + 0.005)?.year ?? null };
}
