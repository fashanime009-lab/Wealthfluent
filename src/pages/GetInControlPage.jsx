import { useState } from "react";
import CourseLesson, { Bars, Slider, ink } from "@/components/learn/CourseLesson";
import CourseShell from "@/components/learn/CourseShell";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { safetyNet, splitPay, twoPeople, yearlyBill } from "@/services/calculators/moneyControl";

const LESSONS = ["budgeting-basics", "emergency-funds", "sinking-funds", "net-worth-tracking"];

const plural = (n) => `${n} ${n === 1 ? "month" : "months"}`;

export default function GetInControlPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(Math.round(v), currency);

  return (
    <CourseShell
      title="Get in control"
      seoTitle="Get in Control of Your Money: 4 Quick Lessons"
      description="Budgeting, emergency funds, sinking funds and net worth in four two-minute lessons. Guess first, then move the numbers."
      path="/learn/get-in-control"
      icon="/3d/nav-icon-compass.webp"
      slugs={LESSONS}
      recap="Protect your savings share, keep three months of essentials in cash, spread out the bills you can see coming, and watch what you own minus what you owe. Next, put the money you save to work."
      next={{ label: "Start How money grows", to: "/learn/how-money-grows" }}
      note="The amounts are examples, so use your own."
    >
      {(shared) => (
        <>
          <Budget shared={shared(0)} currency={currency} fmt={fmt} />
          <SafetyNet shared={shared(1)} currency={currency} fmt={fmt} />
          <YearlyBills shared={shared(2)} currency={currency} fmt={fmt} />
          <NetWorth shared={shared(3)} currency={currency} fmt={fmt} />
        </>
      )}
    </CourseShell>
  );
}

function Budget({ shared, currency, fmt }) {
  const [needs, setNeeds] = useState(60);
  const base = splitPay(currency, 60);
  const live = splitPay(currency, needs);
  return (
    <CourseLesson
      {...shared}
      title="Budgeting"
      question={`A common rule splits your pay 50% needs, 30% wants, 20% savings. But rent and bills already take 60% of your ${fmt(base.pay)}. What should shrink?`}
      options={[
        { key: "save", label: "Savings" },
        { key: "wants", label: "Wants" },
        { key: "both", label: "A bit of both" },
      ]}
      answer="wants"
      explain={`Shrink wants first. A 60/20/20 split still puts ${fmt(base.save)} a month towards savings and extra debt payments.`}
      idea="A budget is a plan you make before the month starts. When needs run high, take it from wants and keep saving, even if you can only manage 10% for now. Move the savings out on payday, so you never have to save what's left."
      action={{ text: "Look at last month's bank statement and add up only your needs. What share of your pay is it?", label: "Read the budgeting guide", to: "/learn/budgeting-basics" }}
      source={{ label: "OpenStax, Contemporary Mathematics, 6.5 Making a Personal Budget", href: "https://openstax.org/books/contemporary-mathematics/pages/6-5-making-a-personal-budget" }}
    >
      <Slider label="Share of pay that goes on needs" value={needs} onChange={setNeeds} min={40} max={80} step={5} display={`${needs}%`} />
      <Bars
        max={live.pay}
        rows={[
          { label: `Needs, ${live.needsPct}%`, value: live.needs, display: fmt(live.needs) },
          { label: `Wants, ${live.wantsPct}%`, value: live.wants, display: fmt(live.wants) },
          { label: `Savings and extra debt payments, ${live.savePct}%`, value: live.save, display: fmt(live.save), strong: true },
        ]}
      />
    </CourseLesson>
  );
}

function SafetyNet({ shared, currency, fmt }) {
  const [months, setMonths] = useState(3);
  const base = safetyNet(currency, 3);
  const live = safetyNet(currency, months);
  return (
    <CourseLesson
      {...shared}
      title="Emergency fund"
      question={`You take home ${fmt(base.pay)} a month and spend ${fmt(base.essentials)} on essentials. What's a good emergency fund to aim for first?`}
      options={[
        { key: "one", label: `${fmt(base.pay)}, one month's pay` },
        { key: "right", label: `${fmt(base.target)}, three months of essentials` },
        { key: "pay", label: `${fmt(base.pay * 3)}, three months of pay` },
      ]}
      answer="right"
      explain={`Aim for three months of essentials, ${fmt(base.target)}. If your pay stopped, you'd drop the extras, so the fund only has to cover what you can't skip.`}
      idea="An emergency fund stops a bad month from becoming debt. Three months of essentials is a good target; go for six or more if your income is irregular or others depend on it. Keep it somewhere safe that you can reach in a day or two, not in shares."
      action={{ text: "Add up your rent or loan payment, food, bills and insurance for one month, then multiply by three.", label: "Open the emergency fund calculator", to: "/emergency-fund-calculator" }}
      source={{ label: "Moneysmart (Australian government), save for an emergency fund", href: "https://moneysmart.gov.au/saving/save-for-an-emergency-fund" }}
    >
      <Slider label="Months of essentials to cover" value={months} onChange={setMonths} min={1} max={12} display={plural(months)} />
      <Bars
        max={live.essentials * 12}
        rows={[{ label: "Your target", value: live.target, display: fmt(live.target), strong: true }]}
      />
      <p className={`text-[14.5px] leading-6 ${ink}`}>
        Put away {fmt(live.saving)} a month and you get there in <strong className="font-semibold">{plural(live.monthsToBuild)}</strong>.
      </p>
    </CourseLesson>
  );
}

function YearlyBills({ shared, currency, fmt }) {
  const [monthsLeft, setMonthsLeft] = useState(12);
  const base = yearlyBill(currency, 12);
  const live = yearlyBill(currency, monthsLeft);
  return (
    <CourseLesson
      {...shared}
      title="Sinking funds"
      question="Which of these is a real emergency?"
      options={[
        { key: "insurance", label: "The yearly insurance bill" },
        { key: "gifts", label: "Festival or holiday gifts" },
        { key: "hospital", label: "A sudden hospital bill" },
        { key: "service", label: "The car's yearly service" },
      ]}
      answer="hospital"
      explain="Only the hospital bill. The other three come round every year, so you can save for them a little at a time. That pot is called a sinking fund."
      idea={`Divide a yearly bill by the months you have left, and put that much aside each month. A ${fmt(base.bill)} bill is only ${fmt(base.perMonth)} a month if you start a year ahead. Keep it apart from your emergency fund, so a bill you expected never uses up money meant for a shock.`}
      action={{ text: "Name the next big yearly bill you know is coming, its date and its cost. Set it up as a goal.", label: "Open Goals", to: "/goals" }}
      source={SINKING_SOURCE}
    >
      <Slider label={`Months until a ${fmt(live.bill)} bill`} value={monthsLeft} onChange={setMonthsLeft} min={1} max={12} display={plural(monthsLeft)} />
      <Bars max={live.bill} rows={[{ label: "Put aside each month", value: live.perMonth, display: fmt(live.perMonth), strong: true }]} />
    </CourseLesson>
  );
}

const SINKING_SOURCE = {
  label: "Cooperative Extension (US), occasional and seasonal expenses worksheet (PDF)",
  href: "https://personal-finance.extension.org/wp-content/uploads/2019/05/Worksheet_-2_Occasional_and_Seasonal_Expenses.pdf",
};

function NetWorth({ shared, currency, fmt }) {
  const [left, setLeft] = useState(100);
  const base = twoPeople(currency, 100);
  const live = twoPeople(currency, left);
  const aWins = live.a.net > live.b.net;
  return (
    <CourseLesson
      {...shared}
      title="Net worth"
      question={`A earns ${fmt(base.a.pay)} a month, owns ${fmt(base.a.owns)} and owes ${fmt(base.a.owes)}. B earns ${fmt(base.b.pay)}, owns ${fmt(base.b.owns)} and owes ${fmt(base.b.owes)}. Who is wealthier?`}
      options={[
        { key: "a", label: "A" },
        { key: "b", label: "B" },
      ]}
      answer="b"
      explain={`B's net worth is ${fmt(base.b.net)}, while A's is ${fmt(base.a.net)}, even on double the pay. Pay down A's loan and see when that changes.`}
      idea="Net worth is what you own minus what you owe. Pay is what comes in; net worth is what you've kept. It can be below zero early on, and that's common with a student loan. What counts is that it's higher than last year."
      action={{ text: "List what you own at today's selling price, then everything you owe. Save the number and check it again in three months.", label: "Open the net worth calculator", to: "/networth-calculator" }}
      source={{ label: "Investor.gov (US SEC), figure out your finances", href: "https://www.investor.gov/introduction-investing/investing-basics/save-and-invest/figure-out-your-finances" }}
    >
      <Slider label="A still owes" value={left} onChange={setLeft} min={0} max={100} step={5} display={fmt(live.a.owes)} />
      <Bars
        max={base.a.owns}
        rows={[
          { label: "A's net worth", value: live.a.net, display: fmt(live.a.net), strong: aWins },
          { label: "B's net worth", value: live.b.net, display: fmt(live.b.net), strong: !aWins },
        ]}
      />
    </CourseLesson>
  );
}
