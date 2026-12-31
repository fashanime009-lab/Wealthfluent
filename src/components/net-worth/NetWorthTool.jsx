import { useState } from "react";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import BudgetHint from "@/components/plan/BudgetHint";
import BudgetStrip from "@/components/plan/BudgetStrip";
import PlanBanner from "@/components/plan/PlanBanner";
import { useSettings } from "@/context/SettingsContext";
import { currencies } from "@/data/currencies";
import { getFinancialProfile, saveFinancialProfile } from "@/engine/financialProfile";
import { trackEvent } from "@/lib/analytics";
import { loadPlan } from "@/services/tools/budgetPlan";
import { monthName, thisMonth } from "@/services/tools/months";
import { bookFromBudget, deleteBook, exampleBook, loadBook, saveBook, scaledTo, starterBook, totalsOf, withMonth } from "@/services/tools/netWorthBook";
import { formatCurrency } from "@/utils/currency";
import WhatItSays from "./WhatItSays";
import WorthHistory from "./WorthHistory";
import WorthList from "./WorthList";
import WorthStage from "./WorthStage";

export default function NetWorthTool() {
  const { settings } = useSettings();
  const { currency } = settings;
  const fmt = (v) => formatCurrency(v, currency);
  const money = currencies.find((c) => c.code === currency);
  const [now] = useState(() => thisMonth());
  const [start] = useState(() => {
    const saved = loadBook();
    if (saved) return { book: saved, fromBudget: false };
    const book = bookFromBudget(loadPlan(thisMonth()));
    return { book, fromBudget: Boolean(book) };
  });
  const [own, setOwn] = useState(start.book);
  const [canSave, setCanSave] = useState(true);
  // The example can be played with, but it's never saved as the visitor's.
  const [tried, setTried] = useState(null);
  const [profile, setProfile] = useState(getFinancialProfile);

  const example = tried?.currency === currency ? tried.book : exampleBook(scaledTo(currency));
  const book = own ?? example;
  const totals = totalsOf(book.items);
  const keep = (next) => {
    const dated = withMonth(next, now);
    setOwn(dated);
    setCanSave(saveBook(dated));
  };
  const change = (items) => (own ? keep({ ...own, items }) : setTried({ currency, book: { ...example, items } }));
  const begin = () => {
    keep(starterBook());
    trackEvent("net_worth_started");
  };
  const reset = () => {
    deleteBook();
    setOwn(null);
    setTried(null);
  };

  // Filled in from the budget and not saved yet: that happens on the first edit.
  const untouched = start.fromBudget && own === start.book;
  const before = own?.log.filter((e) => e.month < now).at(-1);
  const since = before && { by: totals.net - (before.own - before.owe), since: monthName(before.month) };
  // Only for someone who has a checkup, and only once they press the button.
  const inCheckup = own && profile && totals.own > 0 && (Math.round(Number(profile.totalAssets) || 0) !== Math.round(totals.own) || Math.round(Number(profile.totalLiabilities) || 0) !== Math.round(totals.owe));

  return (
    <>
      {!untouched && <PlanBanner isExample={!own} canSave={canSave} what="amounts" noun="list" onStart={begin} onReset={reset} />}
      {untouched && (
        <BudgetStrip matched title="Filled in from your budget." note="It has what your budget knows you own and owe. Add the rest, like your bank balance and your home." />
      )}
      {!own && <BudgetHint label="Try the Budget Planner">Want what you own and owe filled in for you?</BudgetHint>}
      {inCheckup && (
        <BudgetStrip
          title="Your Health Checkup has different totals."
          note={`Update it to ${fmt(totals.own)} owned and ${fmt(totals.owe)} owed.`}
          actions={[{ label: "Update my checkup", onClick: () => setProfile(saveFinancialProfile({ totalAssets: Math.round(totals.own), totalLiabilities: Math.round(totals.owe) }) ?? profile) }]}
        />
      )}
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.05fr] lg:gap-6">
        <WorthList items={book.items} onChange={change} symbol={money?.symbol} locale={money?.locale} fmt={fmt} />
        <div className="space-y-4 lg:sticky lg:top-24">
          <WorthStage totals={totals} change={since} fmt={fmt} />
          {(totals.own > 0 || totals.owe > 0) && <PostResultPrompt label="Your net worth" value={fmt(totals.net)} route="/networth-calculator" />}
        </div>
      </div>
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
        <WhatItSays items={book.items} currency={currency} fmt={fmt} />
        <WorthHistory book={book} saved={Boolean(own)} fmt={fmt} />
      </div>
    </>
  );
}
