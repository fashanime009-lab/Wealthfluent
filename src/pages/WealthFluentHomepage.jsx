import Hero from "../components/home/Hero";
import QuestionCards from "../components/home/QuestionCards";
import FinancialStatusWidget from "../components/home/FinancialStatusWidget";
import StatsStrip from "../components/home/StatsStrip";
import CalculatorsSection from "../components/home/calculators/CalculatorsSection";
import WorkspacePanel from "../components/home/WorkspacePanel";
import HowItWorks from "../components/home/HowItWorks";
import LearningSection from "../components/home/LearningSection";
import ToolFinder from "../components/home/ToolFinder";
import HomeFAQ from "../components/home/HomeFAQ";
import Seo from "@/components/seo/Seo";
import { organizationSchema, websiteSchema, faqSchema } from "@/components/seo/schema";
import { HOME_FAQ_ITEMS } from "@/data/homeFaq";
import { TOTAL_CALCULATORS } from "@/data/calculators";

export default function WealthFluentHomepage() {
  return (
    <div className="bg-[#eef1ec] dark:bg-[#0b1210]">
      <Seo
        title="Free Financial Calculators, Verdicts & Tools | FINAIW"
        description={`${TOTAL_CALCULATORS}+ free finance calculators (SIP, EMI, FD, CAGR, retirement, FIRE), real rent-vs-buy and debt-vs-invest verdicts, and goal tracking — no account, no paywall.`}
        path="/"
        keywords="financial calculators, SIP calculator, EMI calculator, retirement calculator, FIRE calculator, personal finance, investment planning"
        jsonLd={[
          organizationSchema,
          websiteSchema,
          faqSchema(HOME_FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <Hero />
      <QuestionCards />
      <CalculatorsSection />
      <WorkspacePanel />

      {/* The visitor's own status (from their saved profile, on this
          device) next to what the site is, in four numbers. */}
      <section className="mx-auto max-w-[1240px] px-5 pt-12 sm:px-8 sm:pt-16 lg:px-12">
        <div className="grid gap-4 lg:grid-cols-2">
          <FinancialStatusWidget />
          <StatsStrip />
        </div>
      </section>
      <HowItWorks />
      <LearningSection />
      <ToolFinder />
      <HomeFAQ />
    </div>
  );
}
