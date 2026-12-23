import { useState } from "react";
import CourseLesson, { Bars, Slider, ink } from "@/components/learn/CourseLesson";
import CourseShell from "@/components/learn/CourseShell";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { BUYING_COST_PCT, UPKEEP_PCT, cardUse, homeLoan, onePointMore, rentOrBuy, twoDebts } from "@/services/calculators/debtAndHome";

const LESSONS = ["debt-management", "credit-score", "home-loan-basics", "rent-vs-buy-a-home"];

// "About ₹39,400", not "About ₹39,426".
const round = (v, digits = 3) => Number(v.toPrecision(digits));
const plural = (n) => `${n} ${n === 1 ? "year" : "years"}`;

export default function DebtAndHomePage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(Math.round(v), currency);
  const about = (v) => fmt(round(v));

  return (
    <CourseShell
      title="Debt and home"
      seoTitle="Debt and Home: 4 Quick Lessons"
      description="Which debt to clear first, credit scores, home loans, and renting or buying, in four two-minute lessons. Guess first, then move the numbers."
      path="/learn/debt-and-home"
      icon="/3d/nav-icon-scale.webp"
      slugs={LESSONS}
      recap="Clear the highest rate first, pay on time and stay well under your card limit, take the shortest home loan you can comfortably pay, and count every cost before you buy. Now see how your own numbers look."
      next={{ label: "Take the financial check-up", to: "/financial-health-checkup" }}
      note="The rates, rents and prices are examples, so use your own."
    >
      {(shared) => (
        <>
          <WhichDebt shared={shared(0)} currency={currency} fmt={fmt} about={about} />
          <CreditScore shared={shared(1)} currency={currency} fmt={fmt} about={about} />
          <HomeLoan shared={shared(2)} currency={currency} fmt={fmt} about={about} />
          <RentOrBuy shared={shared(3)} currency={currency} fmt={fmt} about={about} />
        </>
      )}
    </CourseShell>
  );
}

function WhichDebt({ shared, currency, fmt, about }) {
  const [extraPct, setExtraPct] = useState(10);
  const base = twoDebts(currency, 10);
  const live = twoDebts(currency, extraPct);
  const most = twoDebts(currency, 2);
  return (
    <CourseLesson
      {...shared}
      title="Paying off debt"
      question={`You owe ${fmt(base.card)} on a card at ${base.cardRate}% and ${fmt(base.loan)} on a loan at ${base.loanRate}%. You have ${fmt(base.extra)} extra a month. Where should it go to cost you the least?`}
      options={[
        { key: "loan", label: "The loan, it's smaller" },
        { key: "card", label: "The card, its rate is higher" },
        { key: "split", label: "Half to each" },
      ]}
      answer="card"
      explain={`The card. Clearing the higher rate first costs about ${about(base.rateFirst)} in interest in total. Starting with the smaller loan costs about ${about(base.smallFirst)}.`}
      idea="Pay the minimum on everything, then send all your extra money to the debt with the highest rate. When it's gone, move that whole payment to the next one. Clearing the smallest debt first costs more, but if a quick win keeps you going, it still beats giving up."
      action={{ text: "Write down each debt with its balance, rate and minimum payment. Circle the highest rate.", label: "Open the debt payoff planner", to: "/debt-payoff-planner" }}
      source={{ label: "Financial Consumer Agency of Canada, paying back your debt", href: "https://www.canada.ca/en/financial-consumer-agency/services/debt/paying-debt.html" }}
    >
      <Slider label="Extra you pay each month" value={extraPct} onChange={setExtraPct} min={2} max={30} display={fmt(live.extra)} />
      <Bars
        max={most.smallFirst}
        rows={[
          { label: "Total interest, highest rate first", value: live.rateFirst, display: about(live.rateFirst), strong: true },
          { label: "Total interest, smallest debt first", value: live.smallFirst, display: about(live.smallFirst) },
        ]}
      />
    </CourseLesson>
  );
}

function CreditScore({ shared, currency, fmt, about }) {
  const [usedPct, setUsedPct] = useState(60);
  const { limit, line } = cardUse(currency);
  const live = cardUse(currency, usedPct);
  const point = onePointMore(currency);
  return (
    <CourseLesson
      {...shared}
      title="Credit score"
      question={`Your card's limit is ${fmt(limit)}. How much of it can you use and still look good to lenders?`}
      options={[
        { key: "all", label: `All ${fmt(limit)}, if I pay on time` },
        { key: "most", label: `Up to ${fmt(limit * 0.7)}` },
        { key: "low", label: `Less than ${fmt(line)}` },
      ]}
      answer="low"
      explain={`Try to stay under 30% of your total limit, so less than ${fmt(line)} here. Using most of your limit can make you look stretched, even if you pay on time.`}
      idea={`Lenders use your score to decide whether to lend to you, and at what rate. On a ${fmt(point.loan)} home loan over ${point.years} years, one extra percentage point adds about ${about(point.extra)} a month. Two habits help most: pay every bill on time, and keep your card use low.`}
      action={{ text: "Check your credit report for mistakes, then set your card to pay itself automatically.", label: "Read the credit score guide", to: "/learn/credit-score" }}
      source={{ label: "Financial Consumer Agency of Canada, improving your credit score", href: "https://www.canada.ca/en/financial-consumer-agency/services/credit-reports-score/improve-credit-score.html" }}
    >
      <Slider label="Balance on the card" value={usedPct} onChange={setUsedPct} min={0} max={100} step={5} display={fmt(live.used)} />
      <Bars
        max={limit}
        rows={[
          { label: "Share of your limit in use", value: live.used, display: `${usedPct}%`, strong: usedPct < 30 },
          { label: "Try to stay under", value: line, display: "30%", strong: true },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {usedPct < 30 ? "You're under 30%. Keep it there." : live.over > 0 ? `Pay off a bit more than ${fmt(live.over)} to get under 30%.` : "Right on the line. Pay off a little more to get under it."}
      </p>
    </CourseLesson>
  );
}

function HomeLoan({ shared, currency, fmt, about }) {
  const [years, setYears] = useState(30);
  const short = homeLoan(currency, 15);
  const long = homeLoan(currency, 30);
  const live = homeLoan(currency, years);
  return (
    <CourseLesson
      {...shared}
      title="Home loan"
      question={`You borrow ${fmt(short.loan)} at ${short.rate}%. Taking 30 years instead of 15 cuts the monthly payment from ${about(short.monthly)} to ${about(long.monthly)}. What happens to the total interest?`}
      options={[
        { key: "same", label: "It stays about the same" },
        { key: "half", label: "It goes up by half" },
        { key: "double", label: "It more than doubles" },
      ]}
      answer="double"
      explain={`It more than doubles, from about ${about(short.interest)} to ${about(long.interest)}. You borrow the same money, but you pay interest on it for twice as long.`}
      idea="A longer loan is easier each month and dearer overall. Choose the shortest one you can pay comfortably, with room for a bad month. Already have a long loan? Paying a little extra towards what you borrowed shortens it, and it saves the most in the early years."
      action={{ text: "Ask your lender two things: is there a fee for paying extra, and will it shorten the loan or only lower the payment?", label: "Open the EMI calculator", to: "/emi-calculator" }}
      source={{ label: "US Federal Reserve, a consumer's guide to mortgage refinancings", href: "https://www.federalreserve.gov/pubs/refinancings/" }}
    >
      <Slider label="Length of the loan" value={years} onChange={setYears} min={10} max={30} display={plural(years)} />
      <Bars
        max={Math.max(long.interest, live.loan)}
        rows={[
          { label: "You borrow", value: live.loan, display: fmt(live.loan) },
          { label: "Interest you pay on top", value: live.interest, display: about(live.interest), strong: true },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        Monthly payment: <strong className="font-semibold">{about(live.monthly)}</strong>
      </p>
    </CourseLesson>
  );
}

function RentOrBuy({ shared, currency, fmt, about }) {
  const [years, setYears] = useState(3);
  const base = rentOrBuy(currency, 3);
  const live = rentOrBuy(currency, years);
  const rentLess = live.rent < live.buying;
  return (
    <CourseLesson
      {...shared}
      title="Rent or buy"
      question={`You'll stay in a city for three years. Rent is ${fmt(base.rent)} a month, or you could buy a similar home for ${fmt(base.price)} with a loan. Which one costs you more money you never get back?`}
      options={[
        { key: "rent", label: "Renting, all the rent is gone" },
        { key: "buy", label: "Buying" },
      ]}
      answer="buy"
      explain={`Buying, in this example. Loan interest, upkeep and the one-off costs of buying come to about ${about(base.buying)} a month over three years. None of that comes back, just like rent.`}
      idea="Rent isn't wasted money, and a loan payment isn't all savings. The costs of buying are paid once, so the longer you stay, the more they spread out. Prices matter too: a home that gains value helps the buyer, and one that loses value hurts. Buying for stability is a good reason too."
      action={{ text: "Find the rent and the price of two similar homes in your area, and decide how long you'd really stay.", label: "Try the Rent vs Buy verdict", to: "/verdict/rent-vs-buy" }}
      source={{ label: "OpenStax, Contemporary Mathematics, 6.12 Renting and Homeownership", href: "https://openstax.org/books/contemporary-mathematics/pages/6-12-renting-and-homeownership" }}
    >
      <Slider label="How long you stay" value={years} onChange={setYears} min={1} max={20} display={plural(years)} />
      <Bars
        max={rentOrBuy(currency, 1).buying}
        rows={[
          { label: "Renting, gone each month", value: live.rent, display: fmt(live.rent), strong: rentLess },
          { label: "Buying, gone each month", value: live.buying, display: about(live.buying), strong: !rentLess },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {rentLess ? "Renting costs less here." : "Buying costs less here."} This counts loan interest, {UPKEEP_PCT}% of the price a year for upkeep, and {BUYING_COST_PCT}% once for buying costs. It leaves out price changes, rent rises and what your deposit could earn.
      </p>
    </CourseLesson>
  );
}
