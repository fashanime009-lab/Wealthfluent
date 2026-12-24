import { useMemo } from "react";
import Hero from "../components/home/Hero";
import FinancialStatusWidget from "../components/home/FinancialStatusWidget";
import AllCalculators from "../components/home/AllCalculators";
import MyAnswers from "../components/home/MyAnswers";
import PlanningTools from "../components/home/PlanningTools";
import WorkspacePanel from "../components/home/WorkspacePanel";
import LearningSection from "../components/home/LearningSection";
import ToolFinder from "../components/home/ToolFinder";
import HomeFAQ from "../components/home/HomeFAQ";
import Seo from "@/components/seo/Seo";
import { organizationSchema, websiteSchema, faqSchema } from "@/components/seo/schema";
import { HOME_FAQ_ITEMS } from "@/data/homeFaq";
import { TOTAL_CALCULATORS } from "@/data/calculators";
import useMyNumbers from "@/hooks/useMyNumbers";
import { myAnswers } from "@/services/calculators/myAnswers";
import { calculateWhereDoIStand } from "@/services/calculators/whereDoIStand";

// One set of numbers, four sliders at the top, answers the whole page: first
// where the visitor stands, then what those numbers already say.
export default function WealthFluentHomepage() {
  const me = useMyNumbers();
  const { age, income, saving, netWorth, currency } = me;
  const standing = useMemo(
    () => calculateWhereDoIStand({ age, monthlyIncome: income, monthlySavings: saving, investments: netWorth, debt: 0, currencyCode: currency }),
    [age, income, saving, netWorth, currency],
  );
  const answers = useMemo(() => myAnswers({ age, income, saving, netWorth, currency }), [age, income, saving, netWorth, currency]);

  // The same numbers for any calculator opened from the question box.
  const carried = { prefill: { currency, values: Object.assign({}, ...Object.values(answers).map((a) => a.prefill)) } };

  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
      <Seo
        title="Free Financial Calculators, Verdicts & Tools | FINAIW"
        description={`${TOTAL_CALCULATORS}+ free finance calculators (SIP, EMI, FD, CAGR, retirement, FIRE), rent-vs-buy and debt-vs-invest verdicts, and goal tracking. No account, no paywall.`}
        path="/"
        keywords="financial calculators, SIP calculator, EMI calculator, retirement calculator, FIRE calculator, personal finance, investment planning"
        jsonLd={[
          organizationSchema,
          websiteSchema,
          faqSchema(HOME_FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <Hero me={me} standing={standing} />
      <MyAnswers me={me} answers={answers} />
      {/* Only for people who have saved their numbers on this device. */}
      <section className="mx-auto max-w-[860px] px-5 pb-10 empty:hidden sm:px-8">
        <FinancialStatusWidget />
      </section>
      <ToolFinder state={carried} />
      <PlanningTools />
      <WorkspacePanel />
      <AllCalculators />
      <LearningSection />
      <HomeFAQ />
    </div>
  );
}
