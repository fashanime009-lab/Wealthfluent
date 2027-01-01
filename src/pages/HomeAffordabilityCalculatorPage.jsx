import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import { useSettings } from "../context/SettingsContext";
import { useDefaultableObject, useFieldBounds } from "@/hooks/useDefaultableField";
import { formatCurrency } from "../utils/currency";
import { calculateHomeAffordability, homeLimit } from "../services/calculators/homeAffordability";
import DayOneCash from "@/components/home-afford/DayOneCash";
import BalloonScene from "@/components/home-afford/BalloonScene";
import HomeStage from "@/components/home-afford/HomeStage";
import PlanLevers from "@/components/plan/PlanLevers";
import { card, green, ink, muted } from "@/components/plan/styles";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";
import SliderField from "@/components/calculators/SliderField";
import CalcSection from "@/components/calculators/CalcSection";
import CalcTable from "@/components/calculators/CalcTable";
import { calcLinkClass, calcStrongClass } from "@/components/calculators/calcStyles";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

const FAQ_ITEMS = [
  { q: "What EMI-to-income ratio is considered safe?", a: "Most lenders and financial planners treat 30-40% of monthly income as the safe upper limit for a home loan EMI. Above 40%, less is left over for other goals and emergencies; above 50%, a single income disruption can put the loan at risk." },
  { q: "Why does this ask for my other expenses and existing EMIs?", a: "A property can look affordable purely on income, but if you're already paying off a car loan or have high monthly expenses, the cash actually available for a new EMI is much smaller. Lenders check this too — it's the debt-to-income ratio, not just income, that decides how much you can realistically borrow." },
  { q: "Should I stretch my budget to buy a more expensive home?", a: "Generally no. A home loan is typically the largest, longest debt most people take on — buying at the edge of what you can afford leaves no room for a job change, medical expense, or rate increase (most home loans in India are floating rate) without real financial stress." },
  { q: "How much down payment do I need?", a: "In India, RBI rules cap a home loan at 90% of the property's value for loans up to ₹30 lakh, 80% up to ₹75 lakh and 75% above that, so you need at least 10–25% yourself, plus stamp duty and registration, which lenders don't finance. A bigger down payment means a smaller EMI and less interest over the loan." },
  { q: "Should I include my spouse's income?", a: "If you'll apply jointly and both incomes will go towards the EMI, yes, and include both partners' existing EMIs too. Check that the home is still affordable on one income for a few months, in case either of you takes a career break or loses a job." },
  { q: "What happens if interest rates rise?", a: "On a floating-rate loan, your lender either raises the EMI or extends the tenure. Run this calculator again at a rate one or two percentage points higher: if the cash left over each month turns negative or uncomfortably small, the home is at the edge of your budget." },
];

const ORDER = ["High Risk", "Caution", "Good", "Excellent"];

// Changes that would bring the home within reach, or leave more room if it
// already is. Each is worked out in full on the visitor's numbers.
function findLevers({ inputs, fmt, step, set }) {
  const now = calculateHomeAffordability(inputs);
  const levers = [];
  const add = (label, change, note) => {
    const next = calculateHomeAffordability({ ...inputs, ...change });
    if (now.monthlyCashAfterEMI >= next.monthlyCashAfterEMI - 1) return;
    const better = ORDER.indexOf(next.recommendation) > ORDER.indexOf(now.recommendation);
    levers.push({
      label,
      result: `EMIs take ${next.debtToIncomeRatio.toFixed(0)}% of income, from ${now.debtToIncomeRatio.toFixed(0)}%${better ? `. Rated ${next.recommendation}` : ""}`,
      note,
      apply: () => set(change),
    });
  };
  if (!(inputs.monthlyIncome > 0) || now.loanAmount <= 0) return levers;

  // The next level up is the target; a home already at the top just gets easier.
  const target = now.recommendation === "Excellent" ? null : homeLimit(inputs, now.recommendation === "Good" ? 30 : 40);
  if (target && target.loan > 0) {
    const short = inputs.propertyPrice - target.price;
    const more = Math.ceil(short / step) * step;
    add(`Put ${fmt(more)} more down`, { downPayment: Math.min(inputs.propertyPrice, inputs.downPayment + more) }, "Save for longer before you borrow.");
    const cheaper = Math.floor(target.price / step) * step;
    add(`Look at homes up to ${fmt(cheaper)}`, { propertyPrice: cheaper }, `${fmt(inputs.propertyPrice - cheaper)} less than this one.`);
  }
  if (inputs.existingEMI > 0) add("Clear your other loans first", { existingEMI: 0 }, `Frees ${fmt(inputs.existingEMI)} a month.`);
  if (inputs.loanTenure <= 25) {
    const years = inputs.loanTenure + 5;
    const next = calculateHomeAffordability({ ...inputs, loanTenure: years });
    const extra = next.estimatedEMI * years * 12 - now.estimatedEMI * inputs.loanTenure * 12;
    add(`Borrow for ${years} years instead of ${inputs.loanTenure}`, { loanTenure: years }, `Easier each month, but ${fmt(extra)} more interest in all.`);
  }
  if (inputs.interestRate > 1) {
    const rate = Math.round((inputs.interestRate - 0.5) * 100) / 100;
    add(`Get the rate down to ${rate}%`, { interestRate: rate }, "Compare lenders before you sign.");
  }
  return levers;
}

export default function HomeAffordabilityCalculatorPage() {
  const { settings } = useSettings();

  const currency = settings.currency;
  const fmt = (v) => formatCurrency(v, currency);

  // ─── State ──────────────────────────────────────────────────────
  const [inputs, setInputs] = useDefaultableObject("homeAffordability", [
    "propertyPrice",
    "downPayment",
    "monthlyIncome",
    "monthlyExpenses",
    "existingEMI",
    "loanTenure",
    "interestRate",
  ]);

  // ─── Update handler ──────────────────────────────────────────────
  const handleChange = (key, value) => {
    setInputs((prev) => ({ ...prev, [key]: Number(value) || 0 }));
  };

  const propertyPriceBounds = useFieldBounds("homeAffordability", "propertyPrice");
  const downPaymentBounds = useFieldBounds("homeAffordability", "downPayment", { propertyPrice: inputs.propertyPrice });
  const monthlyIncomeBounds = useFieldBounds("homeAffordability", "monthlyIncome");
  const monthlyExpensesBounds = useFieldBounds("homeAffordability", "monthlyExpenses");
  const existingEMIBounds = useFieldBounds("homeAffordability", "existingEMI");
  const loanTenureBounds = useFieldBounds("homeAffordability", "loanTenure");
  const interestRateBounds = useFieldBounds("homeAffordability", "interestRate");

  // The rate rise being tested in the 3D, in percentage points.
  const [rise, setRise] = useState(0);
  const results = calculateHomeAffordability(inputs);
  const levers = findLevers({ inputs, fmt, step: downPaymentBounds.step, set: (change) => setInputs((prev) => ({ ...prev, ...change })) });

  // The most this income supports, for three shares of income going to all
  // EMIs (existing ones included), with the down payment entered above.
  const priceRows = [30, 35, 40].map((share) => {
    const { emi, loan, price } = homeLimit(inputs, share);
    return [`${share}% of income`, ...[emi, loan, price].map((v) => (emi > 0 ? fmt(Math.round(v)) : "—"))];
  });

  // Stress test: the same loan at a higher rate.
  const stressRows = [0, 1, 2].map((extra) => {
    const rate = inputs.interestRate + extra;
    const stressed = calculateHomeAffordability({ ...inputs, interestRate: rate });
    return [
      extra === 0 ? `${rate}% (as entered)` : `${rate}% (+${extra} point${extra > 1 ? "s" : ""})`,
      fmt(Math.round(stressed.estimatedEMI)),
      `${stressed.debtToIncomeRatio.toFixed(1)}%`,
      fmt(Math.round(stressed.monthlyCashAfterEMI)),
    ];
  });
  const emi = calculateHomeAffordability(inputs).estimatedEMI;
  return (
    <>
      <Seo
        title="Home Affordability Calculator – Can You Afford It?"
        description="Check whether you can afford a home on your income: estimated EMI, EMI-to-income ratio and debt-to-income ratio, before you commit to a property."
        path="/home-affordability-calculator"
        keywords="home affordability calculator, how much home can I afford, EMI to income ratio, debt to income ratio, home loan eligibility"
        jsonLd={[
          calculatorSchema({
            name: "Home Affordability Calculator",
            description: "Check whether you can afford a home on your income: estimated EMI, EMI-to-income ratio and debt-to-income ratio, before you commit to a property.",
            path: "/home-affordability-calculator",
          }),
          faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
          howToSchema({
            name: "How to Use the Home Affordability Calculator",
            description: "Check whether a home is actually affordable for your income, before you commit to a property.",
            steps: [
              { name: "Enter the property price", text: "Enter the price of the property you're considering in the Property price field." },
              { name: "Enter your down payment", text: "Enter how much you'll pay upfront in the Down payment field." },
              { name: "Enter your monthly income", text: "Enter your monthly take-home income in the Take-home income field." },
              { name: "Enter your other monthly expenses", text: "Enter your regular living expenses in the Living costs field." },
              { name: "Enter any existing EMI", text: "Enter any EMI you're already paying on other loans in the EMIs you already pay field." },
              { name: "Enter the loan tenure", text: "Enter the loan repayment period in years in the Years to repay field." },
              { name: "Enter the interest rate", text: "Enter the expected annual interest rate as a percentage in the Interest rate a year field." },
              { name: "View your result instantly", text: "The calculator instantly shows whether the home fits, the most your income can carry, and the share of income your EMIs would take." },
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
                Home Affordability <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[58ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                How much home your income can really carry, not just how much a lender will approve.
              </p>
            </div>
            <BalloonScene currency={currency} fmt={fmt} />
          </div>

          <div className="mt-8 grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className={`p-6 sm:p-7 ${card}`}>
              <h2 className={`font-display text-[18px] font-bold ${ink}`}>The home</h2>
              <div className="mt-5 space-y-6">
                <SliderField label="Property price" value={inputs.propertyPrice} onChange={(v) => handleChange("propertyPrice", v)} {...propertyPriceBounds} format={fmt} />
                <SliderField label="Down payment" value={inputs.downPayment} onChange={(v) => handleChange("downPayment", v)} {...downPaymentBounds} format={fmt} />
                <SliderField label="Years to repay" value={inputs.loanTenure} onChange={(v) => handleChange("loanTenure", v)} {...loanTenureBounds} suffix=" yrs" />
                <SliderField label="Interest rate a year" value={inputs.interestRate} onChange={(v) => handleChange("interestRate", v)} {...interestRateBounds} suffix="%" hint="Sample value. Enter your own." />
              </div>
              <h2 className={`font-display mt-7 border-t border-[#111814]/10 pt-6 text-[18px] font-bold dark:border-[#eef1ec]/10 ${ink}`}>Your month</h2>
              <div className="mt-5 space-y-6">
                <SliderField label="Take-home income" value={inputs.monthlyIncome} onChange={(v) => handleChange("monthlyIncome", v)} {...monthlyIncomeBounds} format={fmt} />
                <SliderField label="Living costs" value={inputs.monthlyExpenses} onChange={(v) => handleChange("monthlyExpenses", v)} {...monthlyExpensesBounds} format={fmt} hint="Food, bills, travel. Leave out rent you'll stop paying, and other EMIs." />
                <SliderField label="EMIs you already pay" value={inputs.existingEMI} onChange={(v) => handleChange("existingEMI", v)} {...existingEMIBounds} format={fmt} />
              </div>
            </div>
            <div className="lg:sticky lg:top-24">
              <HomeStage inputs={inputs} rise={rise} setRise={setRise} fmt={fmt} />
              {emi > 0 && (
                <div className="mt-4">
                  <PostResultPrompt label="Estimated Monthly EMI" value={fmt(emi)} route="/home-affordability-calculator" />
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-2 lg:gap-6">
            <PlanLevers
              title={results.debtToIncomeRatio <= 40 && results.monthlyCashAfterEMI >= 0 ? "What would give you more room" : "What would make it fit"}
              intro="One change at a time, worked out on your numbers."
              levers={levers}
            />
            <DayOneCash key={currency} inputs={inputs} india={currency === "INR"} fmt={fmt} />
          </div>
          <p className={`mt-6 max-w-[80ch] text-[12.5px] leading-5 ${muted}`}>
            This calculator gives an illustrative estimate only. Actual loan eligibility depends on the lender&apos;s own
            income, credit score, and policy checks.
          </p>

          {/* SEO Content */}
          <div className="mt-16">

            <CalcSection title="What Does 'Affordable' Actually Mean Here?">
              <p>
                This calculator checks a property price against your real monthly cash flow — not just whether a bank
                would approve the loan. It estimates the EMI for the property, then measures that EMI against your
                income and existing obligations using two ratios lenders themselves rely on: EMI-to-income and
                debt-to-income.
              </p>
            </CalcSection>

            <CalcSection title="How the rating works">
              <p>
                The rating looks at all your EMIs together, the new one plus any you already pay, as a share of your
                take-home income: <strong className={calcStrongClass}>30% or less is Excellent</strong> ("Yes, comfortably"),
                up to 40% is Good ("Yes, it fits"), up to 50% is Caution ("It's a stretch"), and above 50% is High Risk. If your expenses and EMIs would add up to
                more than your income, the rating is High Risk whatever the ratio, because the plan doesn't work
                month to month.
              </p>
            </CalcSection>

            <CalcSection title="How much house can you afford?">
              <p>
                Working backwards from your income gives the most a lender's ratio would let you borrow. With your
                income, existing EMIs, down payment, rate and tenure as entered above, and never more than your living
                costs leave room for:
              </p>
              <CalcTable
                caption={`At ${inputs.interestRate}% over ${inputs.loanTenure} years, with ${fmt(inputs.downPayment)} down`}
                columns={["All EMIs at", "Room for a new EMI", "Loan it supports", "Highest property price"]}
                rows={priceRows}
              />
              <p>
                Treat the 40% row as a ceiling, not a target. The 30% row leaves room to keep investing, build an
                emergency fund and absorb a rate rise. To see what any loan costs in total interest, use the{" "}
                <Link to="/emi-calculator" className={calcLinkClass}>
                  Loan EMI Calculator
                </Link>
                .
              </p>
            </CalcSection>

            <CalcSection title="Stress test: what if rates rise?">
              <p>
                Most home loans in India, and many elsewhere, have a floating rate, so your EMI can rise over a{" "}
                {inputs.loanTenure}-year loan. Here is the same loan at your rate and one and two percentage points
                higher:
              </p>
              <CalcTable
                caption={`${fmt(results.loanAmount)} loan over ${inputs.loanTenure} years`}
                columns={["Interest rate", "EMI", "All EMIs as % of income", "Cash left each month"]}
                rows={stressRows}
              />
              <p>
                If the bottom row leaves too little each month, choose a cheaper home, a bigger down payment or a
                longer tenure, or plan to prepay early so a rate rise hits a smaller balance.
              </p>
            </CalcSection>

            <CalcSection title="Down payment and loan limits">
              <p>
                Lenders won't finance the whole price. In India, RBI rules cap the loan at{" "}
                <strong className={calcStrongClass}>90% of the property's value for loans up to ₹30 lakh, 80% for loans
                up to ₹75 lakh and 75% above that</strong>, so you need at least 10–25% of the price yourself. Many
                lenders elsewhere ask for 20% too; in the US, putting down less than 20% on a conventional mortgage
                usually means paying for mortgage insurance.
              </p>
              <p>
                A bigger down payment cuts the EMI and the total interest, but don't empty your savings to make it.
                Keep an emergency fund of several months' expenses, including the new EMI, after you've paid it.
                The{" "}
                <Link to="/emergency-fund-calculator" className={calcLinkClass}>
                  Emergency Fund Calculator
                </Link>{" "}
                works out how much.
              </p>
            </CalcSection>

            <CalcSection title="Costs on top of the price">
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong className={calcStrongClass}>Stamp duty and registration:</strong> set by each state, often
                  several percent of the price, and paid upfront. Lenders don't include it in the loan.
                </li>
                <li>
                  <strong className={calcStrongClass}>Loan fees:</strong> processing, legal and valuation charges, plus
                  GST on fees.
                </li>
                <li>
                  <strong className={calcStrongClass}>Moving in:</strong> interiors, furniture, appliances, and any
                  maintenance deposit or society charges.
                </li>
                <li>
                  <strong className={calcStrongClass}>Running costs:</strong> monthly maintenance, property tax and home
                  insurance, which renters don't pay.
                </li>
              </ul>
              <p>
                Not sure whether to buy at all? The{" "}
                <Link to="/verdict/rent-vs-buy" className={calcLinkClass}>
                  Rent vs Buy verdict
                </Link>{" "}
                compares the two with your own numbers, and our lesson on{" "}
                <Link to="/learn/home-loan-basics" className={calcLinkClass}>
                  home loan basics
                </Link>{" "}
                covers rates, tenure and prepayment.
              </p>
            </CalcSection>

            <CalcSection title="How to Use This Calculator">
              <ol className="list-decimal space-y-2 pl-5">
                <li>Enter the property price you're considering, and how much you'll pay as a down payment.</li>
                <li>Enter your monthly take-home income, other living expenses, and any existing EMI.</li>
                <li>Set the loan tenure and the interest rate you expect to be offered.</li>
                <li>See whether the home fits, the most your income can carry, and what would make it easier.</li>
              </ol>
            </CalcSection>

            <CalcSection title="Why the Ratios Matter More Than the EMI Alone">
              <CalcBenefitGrid
                items={[
                  { title: "EMI-to-Income Ratio", text: "The share of your monthly income the new EMI alone would take. On its own it can look fine even when existing loans already take a big share, which is why the rating uses the debt-to-income ratio instead." },
                  { title: "Debt-to-Income Ratio", text: "The share of income going toward ALL debt — the new EMI plus any existing loans. Most lenders and planners treat 30-40% as the comfortable ceiling. Two people with the same income but different existing debt can have very different real affordability, even for the same property." },
                  { title: "Cash Flow After EMI", text: "What's left every month once the EMI, other expenses, and existing debt are paid. This is the number that determines whether you can still save, invest, and handle a surprise expense." },
                  { title: "A Second Opinion Before You Commit", text: "A lender approving your loan confirms you can legally borrow the amount — not that it's a comfortable fit for your actual monthly life. Those are two different questions." },
                ]}
              />
            </CalcSection>

            <RelatedLinks />

            <VerdictFAQ items={FAQ_ITEMS} className="border-t border-[#111814]/10 pt-10 dark:border-[#eef1ec]/10" />
          </div>
        </div>
      </div>
    </>
  );
}
