import { useState } from "react";
import CourseLesson, { Bars, Slider, ink } from "@/components/learn/CourseLesson";
import CourseShell from "@/components/learn/CourseShell";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { INDEX_COST, fundCosts, fundMix, goldSlice, neededSoon, threeMonths } from "@/services/calculators/startInvesting";

// The first lesson covers two of the old ones, so finishing it completes both.
const LESSONS = [
  ["investment-basics", "market-basics"],
  "mutual-fund-types",
  "index-funds-vs-active-funds",
  "sip-vs-lump-sum",
  "reading-a-mutual-fund-factsheet",
  "gold-and-alternative-assets",
];

const round = (v, digits = 3) => Number(v.toPrecision(digits));
const signed = (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Number(Math.abs(v).toFixed(1))}%`;

export default function StartInvestingPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(Math.round(v), currency);
  const about = (v) => fmt(round(v));

  return (
    <CourseShell
      title="Start investing"
      seoTitle="Start Investing: 6 Quick Lessons"
      description="Fund types, index funds, monthly investing, factsheets and gold in six two-minute lessons. Guess first, then move the numbers."
      path="/learn/start-investing"
      icon="/3d/nav-icon-target.webp"
      slugs={LESSONS}
      recap="Keep money you need soon out of shares, know what a fund holds before you buy it, watch the yearly cost, invest a fixed amount every month, and compare a fund with its index. Now see what a monthly amount could grow to."
      next={{ label: "Open the SIP calculator", to: "/sip-calculator" }}
      note="The rises, falls and costs are examples, not forecasts. Investments can lose money."
    >
      {(shared) => (
        <>
          <NeededSoon shared={shared(0)} currency={currency} fmt={fmt} />
          <FundTypes shared={shared(1)} />
          <FundCosts shared={shared(2)} currency={currency} fmt={fmt} about={about} />
          <MonthlyInvesting shared={shared(3)} currency={currency} fmt={fmt} />
          <Factsheet shared={shared(4)} />
          <Gold shared={shared(5)} />
        </>
      )}
    </CourseShell>
  );
}

function NeededSoon({ shared, currency, fmt }) {
  const [fall, setFall] = useState(30);
  const base = neededSoon(currency, 30);
  const live = neededSoon(currency, fall);
  return (
    <CourseLesson
      {...shared}
      title="Investing basics"
      question={`You have ${fmt(base.amount)} and you'll need all of it next year. Where should it go?`}
      options={[
        { key: "safe", label: "A savings account or fixed deposit" },
        { key: "shares", label: "Shares, they grow faster" },
        { key: "half", label: "Half in each" },
      ]}
      answer="safe"
      explain={`Somewhere safe. If shares fell 30% just before you needed the money, you'd have ${fmt(base.left)} left and no time to wait for a recovery.`}
      idea="Match the investment to when you need the money. Keep the next few years' money safe. Money you won't touch for five years or more can go into shares, which have grown more over long periods. Time gives you a chance to recover from a fall, but never a guarantee."
      action={{ text: "List what you're saving for and the year you'll need each amount. Circle anything due within three years.", label: "Open Goals", to: "/goals" }}
      source={{ label: "FINRA (US broker regulator), risk", href: "https://www.finra.org/investors/investing/investing-basics/risk" }}
    >
      <Slider label="Shares fall by" value={fall} onChange={setFall} min={0} max={50} step={5} display={`${fall}%`} />
      <Bars
        max={live.amount}
        rows={[
          { label: "Kept safe", value: live.amount, display: fmt(live.amount), strong: true },
          { label: "In shares, after the fall", value: live.left, display: fmt(live.left) },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {fall === 0 ? "No fall, no harm. But nobody can promise you that." : <>To get back to {fmt(live.amount)}, shares would then have to rise <strong className="font-semibold">{Math.round(live.gainNeeded)}%</strong>.</>}
      </p>
    </CourseLesson>
  );
}

function FundTypes({ shared }) {
  const [sharesPct, setSharesPct] = useState(50);
  const live = fundMix(sharesPct);
  return (
    <CourseLesson
      {...shared}
      title="Types of funds"
      question="A mutual fund is called a hybrid or balanced fund. What does it hold?"
      options={[
        { key: "shares", label: "Only shares" },
        { key: "mix", label: "Shares and bonds" },
        { key: "gold", label: "Gold and property" },
      ]}
      answer="mix"
      explain="Shares and bonds together. The shares are there for growth, and the bonds are there to make the ride smoother."
      idea="A mutual fund pools many people's money and invests it for them. Equity funds buy shares, debt funds lend money through bonds, and hybrid funds do both. The more shares a fund holds, the more it can grow and the harder it can fall."
      action={{ text: "Pick a fund you own or have heard about. Find out what share of it is in shares.", label: "Read the guide to fund types", to: "/learn/mutual-fund-types" }}
      source={{ label: "AMFI (India's mutual fund association), types of mutual funds", href: "https://www.mutualfundssahihai.com/en/what-are-various-types-mutual-funds" }}
    >
      <Slider label="Share of the fund in shares" value={sharesPct} onChange={setSharesPct} min={0} max={100} step={5} display={`${sharesPct}%`} />
      <Bars
        max={30}
        rows={[
          { label: "In a good year", value: Math.abs(live.good), display: signed(live.good), strong: true },
          { label: "In a bad year", value: Math.abs(live.bad), display: signed(live.bad) },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        That makes it <strong className="font-semibold">{live.kind}</strong>. In our good year, shares gain {live.GOOD_YEAR.shares}% and bonds {live.GOOD_YEAR.bonds}%. In our bad year, shares lose {-live.BAD_YEAR.shares}% and bonds gain {live.BAD_YEAR.bonds}%.
      </p>
    </CourseLesson>
  );
}

function FundCosts({ shared, currency, fmt, about }) {
  const [cost, setCost] = useState(1.5);
  const base = fundCosts(currency, 1.5);
  const live = fundCosts(currency, cost);
  return (
    <CourseLesson
      {...shared}
      title="Index or active funds"
      question={`Two funds both earn ${base.rate}% a year before costs. One charges ${INDEX_COST}% a year, the other 1.5%. After 20 years, how much less do you have in the dearer one?`}
      options={[
        { key: "none", label: "Hardly any less" },
        { key: "five", label: "About 5% less" },
        { key: "fifth", label: "About a fifth less" },
      ]}
      answer="fifth"
      explain={`About a fifth less. ${fmt(base.start)} grows to about ${about(base.low)} in the cheaper fund and ${about(base.high)} in the dearer one. The cost is taken every year, whether the fund does well or not.`}
      idea="An index fund copies a list of companies, such as the biggest in a country, so it's usually cheap to run. An active fund pays people to pick shares and try to beat that list. To be worth it, it has to win by more than its extra cost, year after year."
      action={{ text: "Look up the yearly cost of a fund you own or are thinking about. It's called the expense ratio, TER, MER or OCF.", label: "Compare index and active funds", to: "/learn/index-funds-vs-active-funds" }}
      source={{ label: "Ontario Securities Commission, mutual fund fees", href: "https://www.getsmarteraboutmoney.ca/learning-path/mutual-funds-segregated-funds/mutual-fund-fees/" }}
    >
      <Slider label="The dearer fund's yearly cost" value={cost} onChange={setCost} min={0.3} max={2.5} step={0.1} display={`${cost.toFixed(1)}%`} />
      <Bars
        max={live.low}
        rows={[
          { label: `Fund charging ${INDEX_COST}%, after 20 years`, value: live.low, display: about(live.low), strong: true },
          { label: `Fund charging ${cost.toFixed(1)}%, after 20 years`, value: live.high, display: about(live.high) },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        The extra cost takes <strong className="font-semibold">{about(live.gap)}</strong>, or {Math.round(live.gapPct)}%.
      </p>
    </CourseLesson>
  );
}

function MonthlyInvesting({ shared, currency, fmt }) {
  const [middle, setMiddle] = useState(50);
  const base = threeMonths(currency, 50);
  const live = threeMonths(currency, middle);
  const change = middle - 100;
  return (
    <CourseLesson
      {...shared}
      title="Monthly or all at once"
      question={`You invest ${fmt(base.monthly)} a month for three months. The price halves in month two, then returns to where it started. How did you do?`}
      options={[
        { key: "loss", label: "I lost money" },
        { key: "even", label: "I broke even" },
        { key: "gain", label: "I made money" },
      ]}
      answer="gain"
      explain={`You made money. You put in ${fmt(base.paidIn)} and it's worth ${fmt(base.worth)}, because your second payment bought twice as many units at half the price.`}
      idea="Investing a fixed amount every month is called a SIP in India. You buy more when prices are low and less when they're high, and you never have to guess the right day. If you already have a large sum, investing it all at once has often earned more, but spreading it out softens a sudden fall."
      action={{ text: "Choose an amount you could invest every month without missing it, and a date just after payday.", label: "Open the SIP calculator", to: "/sip-calculator" }}
      source={{ label: "FINRA (US broker regulator), dollar-cost averaging", href: "https://www.finra.org/investors/insights/dollar-cost-averaging" }}
    >
      <Slider label="Price in month two" value={middle} onChange={setMiddle} min={50} max={150} step={5} display={change === 0 ? "No change" : signed(change)} />
      <Bars
        max={Math.max(base.worth, live.worth)}
        rows={[
          { label: "You put in", value: live.paidIn, display: fmt(live.paidIn) },
          { label: "Worth after month three", value: live.worth, display: fmt(live.worth), strong: true },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {change < 0 ? "A dip helped, because the price came back. If it hadn't, you'd have a loss." : change > 0 ? "A jump that doesn't last hurts: you bought fewer units at the high price." : "The price never moved, so you break even."}
      </p>
    </CourseLesson>
  );
}

const FUND_RETURN = 18;

function Factsheet({ shared }) {
  const [index, setIndex] = useState(22);
  const gap = FUND_RETURN - index;
  return (
    <CourseLesson
      {...shared}
      title="Reading a factsheet"
      question={`A fund's factsheet says it gained ${FUND_RETURN}% last year. The index it measures itself against gained 22%. Was that a good year for the fund?`}
      options={[
        { key: "yes", label: `Yes, ${FUND_RETURN}% is a lot` },
        { key: "no", label: "No, it fell behind" },
      ]}
      answer="no"
      explain="No. Almost everything in that market went up, and the fund rose less than its index. A cheap fund that simply copies the index would have done better."
      idea="A factsheet is a fund's short report card. Check four things: what it holds, its risk level, its yearly cost, and how it did against its index over five years or more. One great year tells you very little, and past results can't tell you what happens next."
      action={{ text: "Open the factsheet of one fund and find those four things. It should take five minutes.", label: "See how to read a factsheet", to: "/learn/reading-a-mutual-fund-factsheet" }}
      source={{ label: "Ontario Securities Commission, how to monitor fund performance", href: "https://www.getsmarteraboutmoney.ca/learning-path/mutual-funds-segregated-funds/how-to-monitor-mutual-fund-performance/" }}
    >
      <Slider label="The index gained" value={index} onChange={setIndex} min={5} max={30} display={`${index}%`} />
      <Bars
        max={30}
        rows={[
          { label: "The fund", value: FUND_RETURN, display: `${FUND_RETURN}%`, strong: gap > 0 },
          { label: "Its index", value: index, display: `${index}%`, strong: gap < 0 },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        {gap === 0 ? "The fund matched its index." : `The fund ${gap > 0 ? "beat" : "trailed"} its index by ${Math.abs(gap)} ${Math.abs(gap) === 1 ? "point" : "points"}.`}
      </p>
    </CourseLesson>
  );
}

function Gold({ shared }) {
  const [goldPct, setGoldPct] = useState(10);
  const live = goldSlice(goldPct);
  return (
    <CourseLesson
      {...shared}
      title="Gold"
      question="You hold 90% shares and 10% gold. In a bad year shares fall 20% and gold rises 15%. What happens to your total?"
      options={[
        { key: "even", label: "It breaks even" },
        { key: "five", label: "It falls about 5%" },
        { key: "right", label: "It falls about 16.5%" },
      ]}
      answer="right"
      explain="It falls 16.5% instead of 20%. A small slice of gold softens a bad year, but it doesn't cancel it."
      idea="Gold pays no interest and earns no profits, so you only gain if the price rises. People hold it because it has often done well when inflation or bad times worried investors, though not every time. A small slice can steady your money. A big one is a bet on a single thing."
      action={{ text: "Add up any gold you already own, jewellery included. What share of your savings and investments is it?", label: "Read the guide to gold", to: "/learn/gold-and-alternative-assets" }}
      source={{ label: "Federal Reserve Bank of Chicago, what drives gold prices?", href: "https://www.chicagofed.org/publications/chicago-fed-letter/2021/464" }}
    >
      <Slider label="Share in gold" value={goldPct} onChange={setGoldPct} min={0} max={50} step={5} display={`${goldPct}%`} />
      <Bars
        max={20}
        rows={[
          { label: "Bad year: shares −20%, gold +15%", value: Math.abs(live.bad), display: signed(live.bad) },
          { label: "Good year: shares +20%, gold flat", value: Math.abs(live.good), display: signed(live.good), strong: true },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>More gold makes the bad year milder and the good year smaller.</p>
    </CourseLesson>
  );
}
