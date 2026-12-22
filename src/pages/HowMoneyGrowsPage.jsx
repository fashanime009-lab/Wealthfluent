import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema } from "@/components/seo/schema";
import CourseLesson, { Bars, Slider, green, ink, muted } from "@/components/learn/CourseLesson";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { getCompletedSlugs, markLessonComplete } from "@/services/learningEngine";
import { compounding, nowOrLater, risingPrices, twoFunds } from "@/services/calculators/moneyGrowth";

const PATH = "/learn/how-money-grows";

// Slugs are the existing lessons' own, so progress made here and on the
// separate lesson pages is the same progress.
const LESSONS = ["compound-interest", "time-value-of-money", "understanding-inflation", "understanding-cagr"];

const pct = (v) => `${v.toFixed(1)}%`;
// "About ₹32,000", not "About ₹32,071".
const round = (v, digits) => Number(v.toPrecision(digits));
const plural = (n) => `${n} ${n === 1 ? "year" : "years"}`;

export default function HowMoneyGrowsPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(Math.round(v), currency);
  const short = (v) => formatCurrency(round(v, 3), currency, true);

  const [completed, setCompleted] = useState([]);
  useEffect(() => {
    const refresh = () => setCompleted(getCompletedSlugs());
    refresh();
    window.addEventListener("finaiw:learning-updated", refresh);
    return () => window.removeEventListener("finaiw:learning-updated", refresh);
  }, []);

  const doneCount = LESSONS.filter((slug) => completed.includes(slug)).length;

  const finish = (i) => () => {
    markLessonComplete(LESSONS[i]);
    const target = document.getElementById(LESSONS[i + 1] ?? "course-end");
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  };
  const shared = (i) => ({ n: i + 1, id: LESSONS[i], done: completed.includes(LESSONS[i]), onDone: finish(i), nextLabel: i < 3 ? "Got it, next" : "Finish" });

  return (
    <div className="bg-[#eef1ec] bg-[radial-gradient(760px_460px_at_80%_0%,#dfeee4_0%,transparent_100%)] dark:bg-[#0b1210] dark:bg-[radial-gradient(760px_460px_at_80%_0%,#13241d_0%,transparent_100%)]">
      {/* noindex while this is a trial: the four separate lesson pages still
          exist and cover the same topics. Remove it, and move the route from
          prerender.mjs's extras into routes.mjs, when those redirect here. */}
      <Seo
        title="How Money Grows: 4 Quick Lessons"
        description="Compounding, time value, inflation and CAGR in four two-minute lessons. Guess first, then move the numbers and see why."
        path={PATH}
        noindex
        jsonLd={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Learn", path: "/learn" },
          { name: "How money grows", path: PATH },
        ])}
      />

      <div className="mx-auto max-w-[720px] px-5 py-10 sm:px-8 sm:py-14">
        <Link to="/learn" className={`text-[13px] font-semibold underline decoration-current/30 underline-offset-4 ${muted}`}>
          All lessons
        </Link>

        <div className="mt-6 flex items-start justify-between gap-5">
          <div>
            <h1 className={`font-display text-[38px] font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-[50px] ${ink}`}>How money grows</h1>
            <p className={`mt-4 max-w-[46ch] text-[16px] leading-7 ${muted}`}>
              Four questions, about two minutes each. Take a guess, then move the numbers and see why.
            </p>
          </div>
          <img src="/3d/nav-icon-chart.webp" alt="" width="96" height="96" className="hidden h-24 w-24 shrink-0 sm:block" />
        </div>

        <div className="mt-6 flex items-center gap-3">
          <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden="true">
            {LESSONS.map((slug, i) => (
              <span key={slug} className={`h-1.5 rounded-full transition-colors ${i < doneCount ? "bg-[#047857] dark:bg-[#34d399]" : "bg-[#111814]/10 dark:bg-[#eef1ec]/12"}`} />
            ))}
          </div>
          <p className={`font-mono-tech text-[12px] tabular-nums ${muted}`}>{doneCount} of 4 done</p>
        </div>

        <div className="mt-8 space-y-6">
          <Compounding shared={shared(0)} currency={currency} fmt={fmt} short={short} />
          <TimeValue shared={shared(1)} currency={currency} fmt={fmt} />
          <Inflation shared={shared(2)} currency={currency} fmt={fmt} />
          <Cagr shared={shared(3)} currency={currency} fmt={fmt} />
        </div>

        <section id="course-end" className="mt-10 scroll-mt-24">
          <h2 className={`font-display text-[26px] font-extrabold tracking-[-0.02em] ${ink}`}>
            {doneCount === 4 ? "That's the whole course." : "When you've done all four"}
          </h2>
          <p className={`mt-2 text-[15.5px] leading-7 ${ink}`}>
            Start early, compare money at the same date, plan in future prices, and ask how long a return took. Next, see how your own money is doing.
          </p>
          <Link
            to="/how-am-i-doing-financially-for-my-age"
            className={`mt-3 inline-block text-[15.5px] font-semibold underline decoration-current/30 underline-offset-4 ${green}`}
          >
            Take the 2-minute money check
          </Link>
          <p className={`mt-8 text-[13px] leading-5 ${muted}`}>
            By FINAIW Team. The examples assume the same return or price rise every year. Real ones move up and down, and investments can lose money. This is
            education, not personal financial advice.
          </p>
        </section>
      </div>
    </div>
  );
}

function Compounding({ shared, currency, fmt, short }) {
  const [years, setYears] = useState(30);
  const base = compounding(currency, 30);
  const now = compounding(currency, years);
  const y10 = compounding(currency, 10).total;
  const y20 = compounding(currency, 20).total;
  return (
    <CourseLesson
      {...shared}
      title="Compounding"
      question={`You invest ${fmt(base.monthly)} a month for 30 years and it grows ${base.rate}% a year. What do you end up with?`}
      options={[
        { key: "paid", label: `About ${short(base.paidIn)}` },
        { key: "low", label: `About ${short(base.total * 0.45)}` },
        { key: "right", label: `About ${short(base.total)}` },
        { key: "high", label: `About ${short(base.total * 2)}` },
      ]}
      answer="right"
      explain={`It comes to about ${short(base.total)}. You paid in only ${short(base.paidIn)}; the other ${short(base.growth)} is growth.`}
      idea={`Your returns start earning returns of their own, so the biggest growth comes last. Here the first 10 years get you to ${short(y10)}, while the last 10 add ${short(base.total - y20)}. That makes time the thing to protect: start now, even with a small amount.`}
      action={{ text: "Put in an amount you could really spare each month and see what it becomes.", label: "Open the SIP calculator", to: "/sip-calculator" }}
      source={{ label: "Investor.gov (US SEC), compound interest calculator", href: "https://www.investor.gov/financial-tools-calculators/calculators/compound-interest-calculator" }}
    >
      <Slider label="Years you stay invested" value={years} onChange={setYears} min={1} max={40} display={plural(years)} />
      <Bars
        max={now.total}
        rows={[
          { label: "You paid in", value: now.paidIn, display: short(now.paidIn) },
          { label: "You end up with", value: now.total, display: short(now.total), strong: true },
        ]}
      />
    </CourseLesson>
  );
}

function TimeValue({ shared, currency, fmt }) {
  const [rate, setRate] = useState(7);
  const base = nowOrLater(currency, 7);
  const live = nowOrLater(currency, rate);
  const todayWins = live.nowGrown > live.later;
  return (
    <CourseLesson
      {...shared}
      title="Time value of money"
      question={`${fmt(base.now)} today, or ${fmt(base.later)} in 5 years? You could earn 7% a year on money you have now. Which is worth more?`}
      options={[
        { key: "now", label: `${fmt(base.now)} today` },
        { key: "later", label: `${fmt(base.later)} in 5 years` },
      ]}
      answer="later"
      explain={`At 7% a year, ${fmt(base.now)} grows to ${fmt(base.nowGrown)} in 5 years. That's less than ${fmt(base.later)}, so waiting wins, as long as you're sure you'll be paid. Now raise the rate and watch it flip.`}
      idea={`Money today is worth more than the same amount later, because it can grow in between. To compare two amounts, move them to the same date first. Here the choice flips at about ${pct(base.breakEven)} a year: earn more than that and today's money wins.`}
      action={{ text: "Think of money you're due later, like a bonus or a maturing deposit. Check what the same sum would grow to if you had it now.", label: "Open the future value calculator", to: "/future-value-calculator" }}
      source={{ label: "OpenStax, Principles of Finance, 7.1 Now versus Later", href: "https://openstax.org/books/principles-finance/pages/7-1-now-versus-later-concepts" }}
    >
      <Slider label="What you could earn each year" value={rate} onChange={setRate} min={0} max={15} step={0.5} display={pct(rate)} />
      <Bars
        max={Math.max(live.nowGrown, live.later)}
        rows={[
          { label: `${fmt(live.now)} today, after 5 years`, value: live.nowGrown, display: fmt(live.nowGrown), strong: todayWins },
          { label: "The later payment", value: live.later, display: fmt(live.later), strong: !todayWins },
        ]}
      />
      <p className={`text-[14.5px] font-semibold ${ink}`}>{todayWins ? "Take the money today." : "Waiting is worth more."}</p>
    </CourseLesson>
  );
}

function Inflation({ shared, currency, fmt }) {
  const [years, setYears] = useState(20);
  const base = risingPrices(currency, 20);
  const live = risingPrices(currency, years);
  const india = currency === "INR";
  const extra = base.future - base.today;
  return (
    <CourseLesson
      {...shared}
      title="Inflation"
      question={`Your groceries cost ${fmt(base.today)} a month. If prices rise ${base.rate}% a year, what will the same basket cost in 20 years?`}
      options={[
        { key: "low", label: `About ${fmt(round(base.today + extra * 0.4, 2))}` },
        { key: "right", label: `About ${fmt(round(base.future, 2))}` },
        { key: "high", label: `About ${fmt(round(base.today + extra * 2, 2))}` },
      ]}
      answer="right"
      explain={`The same basket costs about ${fmt(round(base.future, 2))}. Nothing in it changed, only the prices.`}
      idea={`Savings that grow slower than prices buy less each year, even while the balance goes up. So for any goal more than 5 years away, plan with the future price, not today's.${
        india
          ? " RBI's target is 4% inflation, within a 2% to 6% range; we use 6% here to stay on the careful side."
          : currency === "USD"
            ? ` The US Federal Reserve aims for 2% over the longer run; we use ${base.rate}% here to stay on the careful side.`
            : ""
      }`}
      action={{ text: "Pick one goal, such as a home deposit or college fees, and find its price in the year you'll pay for it.", label: "Open the inflation calculator", to: "/inflation-calculator" }}
      source={
        india
          ? { label: "Reserve Bank of India, Annual Report, monetary policy chapter", href: "https://www.rbi.org.in/Scripts/AnnualReportPublications.aspx?Id=1463" }
          : { label: "US Federal Reserve, why it aims for 2% inflation", href: "https://www.federalreserve.gov/faqs/economy_14400.htm" }
      }
    >
      <Slider label="Years from now" value={years} onChange={setYears} min={1} max={40} display={plural(years)} />
      <Bars
        max={live.future}
        rows={[
          { label: "The basket today", value: live.today, display: fmt(live.today) },
          { label: `The same basket in ${plural(years)}`, value: live.future, display: fmt(live.future), strong: true },
        ]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        Keep {fmt(live.today)} in cash until then and it buys what <strong className="font-semibold">{fmt(live.buys)}</strong> buys today.
      </p>
    </CourseLesson>
  );
}

function Cagr({ shared, currency, fmt }) {
  const [years, setYears] = useState(8);
  const base = twoFunds(currency, 8);
  const live = twoFunds(currency, years);
  const aWins = live.cagrA > live.cagrB;
  return (
    <CourseLesson
      {...shared}
      title="CAGR (yearly growth rate)"
      question={`Fund A turned ${fmt(base.start)} into ${fmt(base.endA)} in 5 years. Fund B turned it into ${fmt(base.endB)} in 8 years. Which grew faster?`}
      options={[
        { key: "a", label: "Fund A" },
        { key: "b", label: "Fund B" },
      ]}
      answer="a"
      explain={`Fund A grew about ${pct(base.cagrA)} a year, Fund B only ${pct(base.cagrB)}. B made more money because it had 3 more years, not because it was better.`}
      idea="CAGR turns any gain into one yearly rate, so you can compare a fund, a deposit and gold fairly. It smooths out the bad years though, so it can't tell you how rough the ride was. When someone quotes a big return, ask how many years it took."
      action={{ text: "Take one investment you own. Enter what you put in, what it's worth now and the years between.", label: "Open the CAGR calculator", to: "/cagr-calculator" }}
      source={{ label: "AMFI, Mutual Funds Sahi Hai, what is CAGR", href: "https://www.mutualfundssahihai.com/en/what-is-cagr-or-annualised-return" }}
    >
      <Slider label="Years Fund B took" value={years} onChange={setYears} min={3} max={15} display={plural(years)} />
      <Bars
        max={Math.max(live.cagrA, live.cagrB)}
        rows={[
          { label: "Fund A, 5 years", value: live.cagrA, display: `${pct(live.cagrA)} a year`, strong: aWins },
          { label: `Fund B, ${plural(years)}`, value: live.cagrB, display: `${pct(live.cagrB)} a year`, strong: !aWins },
        ]}
      />
    </CourseLesson>
  );
}
