import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import { formatCurrency } from "../utils/currency";
import { useSettings } from "../context/SettingsContext";
import useDefaultableField, { useFieldBounds } from "@/hooks/useDefaultableField";
import { defaultFor } from "@/data/calculatorDefaults";
import { byYear, emiOf, repay } from "@/services/calculators/loan";
import { currencies } from "@/data/currencies";
import { exampleAmount } from "@/utils/exampleAmounts";
import BallScene from "@/components/loan/BallScene";
import LoanSchedule from "@/components/loan/LoanSchedule";
import LoanStage from "@/components/loan/LoanStage";
import OfferCheck from "@/components/loan/OfferCheck";
import PlanLevers from "@/components/plan/PlanLevers";
import { inYears } from "@/components/plan/time";
import { card, green, ink, muted } from "@/components/plan/styles";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import SliderField from "@/components/calculators/SliderField";
import CalcSection from "@/components/calculators/CalcSection";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

const roundTo = (value, step) => Math.round(value / step) * step;

function yearsAndMonths(totalMonths) {
  const y = Math.floor(totalMonths / 12);
  const m = totalMonths % 12;
  const parts = [];
  if (y) parts.push(`${y} year${y === 1 ? "" : "s"}`);
  if (m) parts.push(`${m} month${m === 1 ? "" : "s"}`);
  return parts.join(" and ") || "0 months";
}

const tableHead = "border-b border-[#111814]/15 text-[#111814] dark:border-[#eef1ec]/15 dark:text-[#eef1ec]";
const tableRow = "border-b border-[#111814]/10 dark:border-[#eef1ec]/10";
const strong = "text-[#111814] dark:text-[#eef1ec]";
const inlineLink =
  "font-semibold text-[#047857] underline decoration-[#047857]/30 underline-offset-4 dark:text-[#34d399] dark:decoration-[#34d399]/30";

// Three questions whose answers use the page's worked example, so they're
// built per currency like the body copy.
function exampleFaqItems({ fmt, principal, rate, years, emi }) {
  const incomeLow = roundTo(emi / 0.4, 1000);
  const incomeHigh = roundTo(emi / 0.35, 1000);
  return [
    {
      q: `How much salary do I need for a ${fmt(principal)} home loan?`,
      a: `It depends on the rate and tenure, because those set the EMI. At ${rate}% over ${years} years, a ${fmt(principal)} loan has an EMI of about ${fmt(emi)}. Lenders set their own limit on how much of your take-home pay can go to EMIs, and keeping all your EMIs to 35–40% of it leaves room to save. On that basis, this EMI needs a take-home income of roughly ${fmt(incomeLow)} to ${fmt(incomeHigh)} a month, and more if you already pay other EMIs.`,
    },
    {
      q: "What happens if I miss an EMI payment?",
      a: "The lender charges a late-payment or bounce fee, usually with GST on top; in India these must be levied as penal charges, not as a higher interest rate. The missed payment is reported to the credit bureaus as overdue, which can lower your credit score and stays in your repayment history. If a loan stays unpaid for more than 90 days, it's classed as a non-performing asset and the lender can start recovery. If you expect to miss a payment, talk to your lender before the due date.",
    },
    {
      q: "Should I prepay my loan or invest the extra money?",
      a: "Compare the loan's interest rate with the return you can realistically expect after tax. Prepaying earns a guaranteed return equal to the loan rate, so it usually wins for expensive debt like personal loans and credit cards. For a cheaper loan, such as a home loan, investing for the long term may come out ahead, but with more risk. Keep an emergency fund either way. The Debt vs Invest verdict on this site compares both with your own numbers.",
    },
  ];
}

const FAQ_ITEMS = [
  { q: "How is EMI calculated?", a: "EMI depends on loan amount, interest rate, and repayment duration using standard amortization formulas." },
  { q: "What is the difference between a flat rate and a reducing-balance rate?", a: "A flat rate charges interest on the original loan amount for the whole tenure, while a reducing-balance rate charges it only on what you still owe. A flat rate therefore costs much more than the same number quoted as a reducing rate — often close to double once converted. This calculator uses the reducing-balance method that home and most bank loans use, so ask a lender to state its rate on that basis before you compare offers." },
  { q: "Does longer loan tenure reduce EMI?", a: "Longer tenure generally reduces monthly EMI but may increase total interest paid." },
  { q: "Which loan has lowest EMI?", a: "Lower EMIs depend on lower interest rates, smaller loan amounts, and longer repayment periods." },
  { q: "Does prepaying a loan reduce EMI or tenure?", a: "Most lenders let you choose: reduce the tenure while keeping the EMI the same (saves the most total interest), or reduce the EMI while keeping the original tenure. Shortening the tenure is usually the better move if you can afford the current EMI." },
  { q: "Is a fixed or floating interest rate better for EMI?", a: "Fixed rates keep your EMI unchanged for the loan's life but are usually priced higher upfront. Floating rates track a benchmark and can rise or fall, which changes your EMI (or tenure) over time — most long-tenure loans like home loans are floating." },
];

// Ways to pay less for this loan, each worked out in full on top of any
// extra already being paid.
function findLevers({ inputs, monthly, yearly, plan, fmt, setMonthly, setYearly, setRate, setYears }) {
  const levers = [];
  const add = (label, change, apply, note) => {
    const next = repay({ ...inputs, monthly, yearly, ...change });
    const saved = plan.interest - next.interest;
    const early = plan.months - next.months;
    if (saved >= 1) levers.push({ label, result: `Saves ${fmt(saved)} in interest${early > 0 ? `, done ${inYears(early)} sooner` : ""}`, note: note?.(next), apply });
  };
  const { emi } = plan;
  if (yearly < emi) add("Pay one extra EMI every year", { yearly: emi }, () => setYearly(emi), () => `${fmt(emi)} once a year, from a bonus for example.`);
  const tenth = Math.round(emi / 10);
  if (monthly < tenth) add("Pay 10% more each month", { monthly: tenth }, () => setMonthly(tenth), () => `${fmt(tenth)} more a month.`);
  if (inputs.years > 5) {
    const years = inputs.years - 5;
    add(`Borrow for ${years} ${years === 1 ? "year" : "years"} instead of ${inputs.years}`, { years }, () => setYears(years), (next) => `The EMI goes up to ${fmt(next.emi)}.`);
  }
  if (inputs.rate > 1) {
    const rate = Math.round((inputs.rate - 0.5) * 100) / 100;
    add(`Get the rate down to ${rate}%`, { rate }, () => setRate(rate), (next) => `Ask your lender, or compare others. The EMI becomes ${fmt(next.emi)}.`);
  }
  return levers;
}

export default function EMICalculatorPage() {
  const [loanAmount, setLoanAmount] = useDefaultableField("emi", "loan");
  const [interestRate, setInterestRate] = useDefaultableField("emi", "rate");
  const [loanYears, setLoanYears] = useDefaultableField("emi", "years");
  const loanBounds = useFieldBounds("emi", "loan");
  const rateBounds = useFieldBounds("emi", "rate");
  const yearsBounds = useFieldBounds("emi", "years");

  const { settings } = useSettings();
  const currency = settings.currency;
  const fmt = (v) => formatCurrency(v, currency);

  // Extra payments, and how far the 3D has been played (null: to the end).
  // Extras belong to one currency, so changing it in Settings clears them.
  const [extra, setExtra] = useState({ currency, monthly: 0, yearly: 0 });
  const { monthly, yearly } = extra.currency === currency ? extra : { monthly: 0, yearly: 0 };
  const setMonthly = (v) => setExtra({ currency, monthly: v, yearly });
  const setYearly = (v) => setExtra({ currency, monthly, yearly: v });
  const [at, setAt] = useState(null);

  const inputs = { loan: loanAmount, rate: interestRate, years: loanYears };
  const plain = repay(inputs);
  const plan = repay({ ...inputs, monthly, yearly });
  const perYear = byYear(plan.rows);
  const levers = findLevers({ inputs, monthly, yearly, plan, fmt, setMonthly, setYearly, setRate: setInterestRate, setYears: setLoanYears });
  const symbol = currencies.find((c) => c.code === currency)?.symbol;

  // Fixed worked examples for the body copy below, independent of the live
  // inputs above — but using the same mortgage-scale default and rate as
  // this page's own currency-aware starting values, so the written example
  // always matches what's actually prefilled above it.
  const examplePrincipal = defaultFor("emi", "loan", currency);
  const exampleRate = defaultFor("emi", "rate", currency);
  const exampleEmi5yr = emiOf(examplePrincipal, exampleRate, 5);
  const exampleEmi3yr = emiOf(examplePrincipal, exampleRate, 3);
  const exampleEmi7yr = emiOf(examplePrincipal, exampleRate, 7);
  const exampleEmi10yr = emiOf(examplePrincipal, exampleRate, 10);
  const exampleInterest3yr = repay({ loan: examplePrincipal, rate: exampleRate, years: 3 }).interest;
  const exampleInterest5yr = repay({ loan: examplePrincipal, rate: exampleRate, years: 5 }).interest;
  const exampleInterest7yr = repay({ loan: examplePrincipal, rate: exampleRate, years: 7 }).interest;
  const exampleInterest10yr = repay({ loan: examplePrincipal, rate: exampleRate, years: 10 }).interest;
  const exampleMonthlyR = (exampleRate / 12 / 100).toFixed(6);
  const emiDropPercent = Math.round((1 - exampleEmi10yr / exampleEmi5yr) * 100);
  const interestRatio = exampleInterest10yr / exampleInterest5yr;

  // Tenure table: the common tenures, plus this currency's default tenure.
  const exampleYears = defaultFor("emi", "years", currency);
  const tenureRows = [...new Set([3, 5, 7, 10, 20, exampleYears])]
    .sort((a, b) => a - b)
    .map((years) => {
      const { emi, interest, total } = repay({ loan: examplePrincipal, rate: exampleRate, years });
      return { years, emi, interest, total };
    });

  // Amortization of the default example loan, shown at milestone years.
  const example = { loan: examplePrincipal, rate: exampleRate, years: exampleYears };
  const withoutPrepay = repay(example);
  const exampleEmi = withoutPrepay.emi;
  const schedule = byYear(withoutPrepay.rows);
  const milestoneRows = schedule.filter((row) => row.year === 1 || row.year % 5 === 0 || row.year === exampleYears);
  const year1 = schedule[0];
  const balanceAfter10 = schedule[Math.min(10, exampleYears) - 1].balance;
  const owedAfter10Percent = Math.round((balanceAfter10 / examplePrincipal) * 100);
  const halfwayYear = schedule.find((row) => row.principal > row.interest)?.year;

  // One prepayment of 5% of the loan at the end of year 1, EMI unchanged.
  const prepayAmount = examplePrincipal * 0.05;
  const withPrepay = repay({ ...example, once: { amount: prepayAmount, month: 12 } });
  const prepayMonthsSaved = exampleYears * 12 - withPrepay.months;
  const prepayInterestSaved = withoutPrepay.interest - withPrepay.interest;

  const faqItems = [
    ...FAQ_ITEMS,
    ...exampleFaqItems({ fmt, principal: examplePrincipal, rate: exampleRate, years: exampleYears, emi: exampleEmi }),
  ];

  return (
    <>
      <Seo
        title="EMI Calculator – Home, Car & Personal Loan Payments"
        description="Work out your monthly EMI, total interest and total repayment for a home, car, personal or education loan. See how tenure and rate change the cost. Free."
        path="/emi-calculator"
        keywords="EMI calculator, loan EMI calculator, home loan EMI calculator, personal loan EMI, car loan EMI, EMI formula"
        jsonLd={[
          calculatorSchema({
            name: "Loan EMI Calculator",
            description: "Work out your monthly EMI, total interest and total repayment for a home, car, personal or education loan. See how tenure and rate change the cost. Free.",
            path: "/emi-calculator",
          }),
          faqSchema(faqItems.map((f) => ({ question: f.q, answer: f.a }))),
          howToSchema({
            name: "How to Use the Loan EMI Calculator",
            description: "Work out your monthly EMI, total interest and total repayment for a home, car, personal or education loan.",
            steps: [
              { name: "Enter the loan amount", text: "Enter the amount you plan to borrow in the Loan amount field." },
              { name: "Enter the interest rate", text: "Enter the annual interest rate as a percentage in the Interest rate field." },
              { name: "Enter the loan duration", text: "Enter the repayment period in years in the Loan duration field." },
              { name: "View your result instantly", text: "The calculator instantly shows your monthly EMI, total interest and total payment." },
            ],
          }),
        ]}
      />

      <div className="relative overflow-x-clip bg-[#eef1ec] dark:bg-[#0b1210]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-12 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.05fr]">
            <div>
              <span className={`inline-flex rounded-full bg-[#047857]/10 px-3.5 py-1.5 text-[13px] font-semibold dark:bg-[#34d399]/12 ${green}`}>Loans · works worldwide</span>
              <h1 className={`font-display mt-4 text-[clamp(38px,5.4vw,60px)] font-extrabold leading-[1.02] tracking-[-0.035em] ${ink}`}>
                Loan EMI <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[56ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                The monthly payment on any loan, how much of it is interest, and how to pay less of it.
              </p>
            </div>
            <BallScene loan={examplePrincipal} fmt={fmt} />
          </div>

          <div className="mt-8 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className={`p-6 sm:p-7 ${card}`}>
              <div className="space-y-7">
                <SliderField label="Loan amount" value={loanAmount} onChange={setLoanAmount} {...loanBounds} format={fmt} />
                <SliderField label="Interest rate a year" value={interestRate} onChange={setInterestRate} {...rateBounds} suffix="%" hint="Sample value. Enter your own." />
                <SliderField label="Years to repay" value={loanYears} onChange={setLoanYears} {...yearsBounds} suffix={loanYears === 1 ? " yr" : " yrs"} />
              </div>
              <div className="mt-7 border-t border-[#111814]/10 pt-6 dark:border-[#eef1ec]/10">
                <h2 className={`font-display text-[18px] font-bold ${ink}`}>Pay a bit extra?</h2>
                <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>The EMI stays the same and the loan ends sooner. Check your lender&apos;s rules on prepaying.</p>
                <div className="mt-5 space-y-7">
                  <SliderField label="Extra every month" value={monthly} onChange={setMonthly} min={0} max={exampleAmount(50000, currency)} step={exampleAmount(1000, currency)} format={fmt} />
                  <SliderField label="Extra once a year" value={yearly} onChange={setYearly} min={0} max={exampleAmount(500000, currency)} step={exampleAmount(10000, currency)} format={fmt} />
                </div>
              </div>
            </div>
            <div className="lg:sticky lg:top-24">
              <LoanStage loan={loanAmount} years={loanYears} plan={plan} plain={plain} perYear={perYear} at={at} setAt={setAt} fmt={fmt} />
              {plan.emi > 0 && (
                <div className="mt-4">
                  <PostResultPrompt label="Monthly EMI" value={fmt(plan.emi)} route="/emi-calculator" />
                </div>
              )}
            </div>
          </div>

          {loanAmount > 0 && (
            <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
              <PlanLevers title="What makes this loan cheaper" intro="One change at a time, worked out on your loan." levers={levers} />
              <OfferCheck key={currency} loan={loanAmount} rate={interestRate} years={loanYears} fmt={fmt} symbol={symbol} />
              <div className="lg:col-span-2">
                <LoanSchedule plan={plan} perYear={perYear} fmt={fmt} />
              </div>
            </div>
          )}
          <p className="mt-6 text-[14px] leading-6 text-[#111814]/75 dark:text-[#eef1ec]/75">
            Have spare cash? See whether prepaying this loan or investing the money comes out ahead:{" "}
            <Link to="/verdict/debt-vs-invest" className={inlineLink}>
              Run the Debt vs Invest verdict →
            </Link>
          </p>
          <p className="mt-2 max-w-[80ch] text-[12.5px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/50">
            These figures are illustrative only and don&apos;t represent actual loan terms or guaranteed approvals. Interest
            rates and loan terms vary by lender policy and borrower eligibility.
          </p>

          <div className="mt-16">

            <CalcSection title="What is a loan EMI calculator?">
              <p>
                An EMI calculator helps borrowers estimate monthly loan repayments based on loan amount, interest
                rate, and repayment duration. It's commonly used for home loans, personal loans, education loans,
                and vehicle financing.
              </p>
              <p>
                EMI stands for Equated Monthly Installment — a fixed payment amount a borrower makes to a lender at
                a specified date each month. Every EMI splits into two parts: interest (the lender's charge for
                lending the money) and principal (the actual loan amount being repaid). In the early years of a
                loan, a larger share of each EMI goes toward interest; as the loan matures, more of it goes toward
                principal, even though the EMI amount itself stays constant throughout the tenure.
              </p>
            </CalcSection>

            <CalcSection title="How is EMI calculated?">
              <p>EMI is calculated using the standard reducing-balance formula:</p>
              <p className="font-mono-tech border border-[#111814]/12 px-4 py-3 text-[13px] tabular-nums text-[#111814] dark:border-[#eef1ec]/12 dark:text-[#eef1ec]">
                EMI = [P × R × (1 + R)^N] / [(1 + R)^N − 1]
              </p>
              <p>
                Here, <strong className="text-[#111814] dark:text-[#eef1ec]">P</strong> is the principal loan
                amount, <strong className="text-[#111814] dark:text-[#eef1ec]">R</strong> is the monthly interest
                rate (annual rate divided by 12, then by 100), and{" "}
                <strong className="text-[#111814] dark:text-[#eef1ec]">N</strong> is the total number of monthly
                installments (loan tenure in years × 12). For example, a {fmt(examplePrincipal)} loan at {exampleRate}% annual interest over
                5 years has R = {exampleMonthlyR} and N = 60, which works out to an EMI of roughly {fmt(exampleEmi5yr)}/month — the same
                figure the calculator above produces for those inputs.
              </p>
            </CalcSection>

            <CalcSection title="EMI example: how tenure changes what you pay">
              <p>
                On a {fmt(examplePrincipal)} loan at {exampleRate}%, the EMI is about {fmt(exampleEmi3yr)} over 3 years, {fmt(exampleEmi5yr)} over 5 years,{" "}
                {fmt(exampleEmi7yr)} over 7 years and {fmt(exampleEmi10yr)} over 10 years. The total interest paid moves the other way: roughly{" "}
                {fmt(exampleInterest3yr)}, {fmt(exampleInterest5yr)}, {fmt(exampleInterest7yr)} and {fmt(exampleInterest10yr)}. Stretching a loan from 5 to 10 years lowers the monthly
                burden by about {emiDropPercent}% but{" "}
                {interestRatio >= 2 ? "more than doubles the interest" : `raises the interest by about ${Math.round((interestRatio - 1) * 100)}%`}.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-[13px]">
                  <caption className="pb-2 text-left text-[12.5px] text-[#111814]/60 dark:text-[#eef1ec]/55">
                    {fmt(examplePrincipal)} at {exampleRate}% a year, by tenure
                  </caption>
                  <thead>
                    <tr className={tableHead}>
                      <th className="py-2 pr-4 font-semibold">Tenure</th>
                      <th className="py-2 pr-4 font-semibold">Monthly EMI</th>
                      <th className="py-2 pr-4 font-semibold">Total interest</th>
                      <th className="py-2 font-semibold">Total repaid</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono-tech tabular-nums">
                    {tenureRows.map((row) => (
                      <tr key={row.years} className={tableRow}>
                        <td className={`py-2 pr-4 font-sans font-semibold ${strong}`}>{row.years} years</td>
                        <td className="py-2 pr-4">{fmt(row.emi)}</td>
                        <td className="py-2 pr-4">{fmt(row.interest)}</td>
                        <td className="py-2">{fmt(row.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                That is the trade-off to weigh before you borrow: a longer tenure makes the EMI comfortable, a
                shorter one makes the loan cheaper. A common rule of thumb is to keep your EMIs at 30–40% of
                monthly income or less, and the{" "}
                <Link to="/home-affordability-calculator" className={inlineLink}>
                  Home Affordability Calculator
                </Link>{" "}
                tests a property against exactly that. For EMIs on other loan amounts and rates, see{" "}
                <Link to="/blog/emi-for-every-loan-amount" className={inlineLink}>
                  EMI for every loan amount
                </Link>
                .
              </p>
            </CalcSection>

            <CalcSection title="Year-by-year: how much of your EMI is interest">
              <p>
                Your EMI stays the same every month, but what it pays for changes. Interest is charged on what you
                still owe, so early on most of each EMI goes to interest. On a {fmt(examplePrincipal)} loan at{" "}
                {exampleRate}% over {exampleYears} years, the EMI is {fmt(exampleEmi)}. In year 1 you pay{" "}
                {fmt(exampleEmi * 12)} in total: <strong className={strong}>{fmt(year1.interest)}</strong> is interest
                and only <strong className={strong}>{fmt(year1.principal)}</strong> reduces the loan.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-[13px]">
                  <caption className="pb-2 text-left text-[12.5px] text-[#111814]/60 dark:text-[#eef1ec]/55">
                    {fmt(examplePrincipal)} at {exampleRate}% over {exampleYears} years: EMI {fmt(exampleEmi)}
                  </caption>
                  <thead>
                    <tr className={tableHead}>
                      <th className="py-2 pr-4 font-semibold">Year</th>
                      <th className="py-2 pr-4 font-semibold">Interest paid</th>
                      <th className="py-2 pr-4 font-semibold">Principal repaid</th>
                      <th className="py-2 font-semibold">Still owed at year end</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono-tech tabular-nums">
                    {milestoneRows.map((row) => (
                      <tr key={row.year} className={tableRow}>
                        <td className={`py-2 pr-4 font-sans font-semibold ${strong}`}>Year {row.year}</td>
                        <td className="py-2 pr-4">{fmt(row.interest)}</td>
                        <td className="py-2 pr-4">{fmt(row.principal)}</td>
                        <td className="py-2">{fmt(row.balance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                {exampleYears > 10 && (
                  <>
                    After 10 years of payments, you still owe {fmt(balanceAfter10)}, about {owedAfter10Percent}% of the
                    original loan.{" "}
                  </>
                )}
                {halfwayYear && halfwayYear > 1 && (
                  <>Principal only overtakes interest in year {halfwayYear}. </>
                )}
                That's why prepaying early saves so much: every extra payment cuts the balance directly, and the
                interest that balance would have charged for the rest of the loan disappears with it.
              </p>
              <p>
                For example, paying an extra {fmt(prepayAmount)} once, at the end of year 1, and keeping the same
                EMI, clears this loan <strong className={strong}>{yearsAndMonths(prepayMonthsSaved)}</strong> early
                and saves about <strong className={strong}>{fmt(roundTo(prepayInterestSaved, 1000))}</strong> in
                interest. Most lenders let you choose between a shorter tenure and a lower EMI after a prepayment;
                a shorter tenure saves more. See also{" "}
                <Link to="/blog/when-is-half-your-home-loan-paid-off" className={inlineLink}>
                  when half of your home loan is really paid off
                </Link>
                .
              </p>
            </CalcSection>

            <CalcSection title="Typical rates and tenures by loan type in India">
              <p>
                One EMI calculator works for every loan, but the rate and tenure you should test differ a lot by
                loan type. These are typical ranges at Indian banks, checked in November 2026. Your rate depends on
                your credit score, income and lender, and floating rates move with the RBI's repo rate.
              </p>
              <ul className="list-disc space-y-3 pl-5">
                <li>
                  <strong className={strong}>Home loans:</strong> roughly 7.5% to 9.5% a year for most borrowers,
                  over 15 to 30 years. Most are floating-rate, so your EMI or tenure changes when rates move.
                  Lenders can't charge a prepayment or foreclosure penalty on a floating-rate loan an individual
                  takes for personal use, which makes prepaying a home loan easy.
                </li>
                <li>
                  <strong className={strong}>Car loans:</strong> roughly 7.5% to 9% a year at most banks for new
                  cars, and higher for used cars or weaker credit, usually over 3 to 7 years. A car loses value
                  every year, so stretching the loan past about five years can leave you owing more than the car is
                  worth.
                </li>
                <li>
                  <strong className={strong}>Personal loans:</strong> from about 10% a year at banks for strong
                  profiles, and often 16% to 24% for others, over 1 to 5 years. Many are fixed-rate, so check the
                  foreclosure charges before you sign: they're usually a percentage of the amount you prepay.
                </li>
              </ul>
            </CalcSection>

            <CalcSection title="Costs beyond the EMI">
              <p>
                The EMI formula only covers the loan amount and interest. Before you compare offers, ask for these
                too, because they change what the loan really costs:
              </p>
              <ul className="list-disc space-y-3 pl-5">
                <li>
                  <strong className={strong}>Processing fee:</strong> a flat fee or a percentage of the loan,
                  usually deducted from the amount you receive. Home loan fees tend to be small; some car and
                  personal loans charge up to about 2% of the loan.
                </li>
                <li>
                  <strong className={strong}>Legal, valuation and stamp duty charges:</strong> home loans add
                  legal and technical checks on the property, and stamp duty on the loan documents, which varies by
                  state.
                </li>
                <li>
                  <strong className={strong}>Bundled loan insurance:</strong> lenders often offer a loan-protection
                  policy and add its one-time premium to the loan. You then pay interest on that premium for the
                  whole tenure, which quietly raises your EMI. It's usually optional, so ask for a quote without it
                  and compare it with a term insurance plan.
                </li>
                <li>
                  <strong className={strong}>GST:</strong> 18% GST applies to fees such as processing, foreclosure
                  and late-payment charges. On a personal or home loan there's no GST on the interest itself, but on
                  a credit card EMI, GST is charged on the interest part of every instalment.
                </li>
                <li>
                  <strong className={strong}>Late-payment and bounce charges:</strong> a missed or failed EMI costs
                  a fee plus GST, and is reported to the credit bureaus.
                </li>
              </ul>
            </CalcSection>

            <CalcSection title="Benefits of EMI calculation">
              <CalcBenefitGrid
                items={[
                  { title: "Better budget planning", text: "EMI calculators help estimate monthly repayment obligations before taking a loan." },
                  { title: "Loan comparison", text: "Borrowers can compare different loan amounts, durations, and interest rates easily." },
                  { title: "Financial clarity", text: "EMI estimation helps avoid unexpected repayment burdens." },
                  { title: "Smarter borrowing", text: "Users can choose more manageable repayment structures." },
                ]}
              />
            </CalcSection>

            <RelatedLinks />

            <VerdictFAQ items={faqItems} className="border-t border-[#111814]/10 pt-10 dark:border-[#eef1ec]/10" />
          </div>
        </div>
      </div>
    </>
  );
}
