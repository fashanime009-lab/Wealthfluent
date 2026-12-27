import { BrowserRouter, Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import Layout from "./components/Layout";
import ScrollToTop from "./components/ScrollToTop";
import PageLoading from "./components/PageLoading";

// ─── Lazy-loaded page components ──────────────────────────────
const AboutPage = lazy(() => import("./pages/AboutPage"));
const LearnPage = lazy(() => import("./pages/LearnPage"));
const LessonPage = lazy(() => import("./pages/LessonPage"));
const GetInControlPage = lazy(() => import("./pages/GetInControlPage"));
const DebtAndHomePage = lazy(() => import("./pages/DebtAndHomePage"));
const StartInvestingPage = lazy(() => import("./pages/StartInvestingPage"));
const StayInvestedPage = lazy(() => import("./pages/StayInvestedPage"));
const ProtectYourFamilyPage = lazy(() => import("./pages/ProtectYourFamilyPage"));
const HowMoneyGrowsPage = lazy(() => import("./pages/HowMoneyGrowsPage"));
const BlogIndexPage = lazy(() => import("./pages/BlogIndexPage"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const CAGRCalculatorPage = lazy(() => import("./pages/CAGRCalculatorPage"));
const CalculatorsPage = lazy(() => import("./pages/CalculatorsPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const DisclaimerPage = lazy(() => import("./pages/DisclaimerPage"));
const TermsOfServicePage = lazy(() => import("./pages/TermsOfServicePage"));
const EMICalculatorPage = lazy(() => import("./pages/EMICalculatorPage"));
const FDCalculatorPage = lazy(() => import("./pages/FDCalculatorPage"));
const FIRECalculatorPage = lazy(() => import("./pages/FIRECalculatorPage"));
const GSTCalculatorPage = lazy(() => import("./pages/GSTCalculatorPage"));
const RDCalculatorPage = lazy(() => import("./pages/RDCalculatorPage"));
const GratuityCalculatorPage = lazy(() => import("./pages/GratuityCalculatorPage"));
const PPFCalculatorPage = lazy(() => import("./pages/PPFCalculatorPage"));
const HRACalculatorPage = lazy(() => import("./pages/HRACalculatorPage"));
const SWPCalculatorPage = lazy(() => import("./pages/SWPCalculatorPage"));
const PowerOfCompoundingPage = lazy(() => import("./pages/PowerOfCompoundingPage"));
const CostOfDelayCalculatorPage = lazy(() => import("./pages/CostOfDelayCalculatorPage"));
const LumpsumCalculatorPage = lazy(() => import("./pages/LumpsumCalculatorPage"));
const StepUpSIPCalculatorPage = lazy(() => import("./pages/StepUpSIPCalculatorPage"));
const NewsPage = lazy(() => import("./pages/NewsPage"));
const InsightsPage = lazy(() => import("./pages/InsightsPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const QuizzesPage = lazy(() => import("./pages/QuizzesPage"));
const RetirementCalculatorPage = lazy(() => import("./pages/RetirementCalculatorPage"));
const SIPCalculatorPage = lazy(() => import("./pages/SIPCalculatorPage"));
const ToolsPage = lazy(() => import("./pages/ToolsPage"));
const WealthFluentHomepage = lazy(() => import("./pages/WealthFluentHomepage"));
const NetWorthCalculatorPage = lazy(() => import("./pages/NetWorthCalculatorPage"));
const NetWorthPercentilePage = lazy(() => import("./pages/NetWorthPercentilePage"));
const IncomePercentilePage = lazy(() => import("./pages/IncomePercentilePage"));
const GoalPlannerPage = lazy(() => import("./pages/GoalPlannerPage"));
const GoalsPage = lazy(() => import("./pages/GoalsPage"));
const TripsPage = lazy(() => import("./pages/TripsPage"));
const FinancialProfilePage = lazy(() => import("./pages/FinancialProfilePage"));
const FinancialGoalPlannerPage = lazy(() => import("./pages/FinancialGoalPlannerPage"));
const InvestmentRiskAnalyzerPage = lazy(() => import("./pages/InvestmentRiskAnalyzerPage"));
const FinancialHealthCheckupPage = lazy(() => import("./pages/FinancialHealthCheckupPage"));
const BudgetPlannerPage = lazy(() => import("./pages/BudgetPlannerPage"));
const MoneyCalendarPage = lazy(() => import("./pages/MoneyCalendarPage"));
const DebtPayoffPlannerPage = lazy(() => import("./pages/DebtPayoffPlannerPage"));

const GoalSIPCalculatorPage = lazy(() => import("./pages/GoalSIPCalculatorPage"));
const AnnualRetirementIncomePage = lazy(() => import("./pages/AnnualRetirementIncomePage"));
const BondYieldCalculatorPage = lazy(() => import("./pages/BondYieldCalculatorPage"));
const FutureValueCalculatorPage = lazy(() => import("./pages/FutureValueCalculatorPage"));
const InflationCalculatorPage = lazy(() => import("./pages/InflationCalculatorPage"));
const RateOfReturnCalculatorPage = lazy(() => import("./pages/RateOfReturnCalculatorPage"));
const RetirementInvestmentTrackerPage = lazy(() => import("./pages/RetirementInvestmentTrackerPage"));
const WealthAgeCalculatorPage = lazy(() => import("./pages/WealthAgeCalculatorPage"));
const HelpPage = lazy(() => import("./pages/HelpPage"));
const FeedbackPage = lazy(() => import("./pages/FeedbackPage"));
const SitemapPage = lazy(() => import("./pages/SitemapPage"));
const VerdictIndex = lazy(() => import("./pages/verdict/VerdictIndex"));
const RentVsBuyPage = lazy(() => import("./pages/verdict/RentVsBuyPage"));
const DebtVsInvestPage = lazy(() => import("./pages/verdict/DebtVsInvestPage"));
const LeaseVsBuyPage = lazy(() => import("./pages/verdict/LeaseVsBuyPage"));
const InsuranceNeedPage = lazy(() => import("./pages/verdict/InsuranceNeedPage"));
const TermVsEndowmentPage = lazy(() => import("./pages/verdict/TermVsEndowmentPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const HomeBuyingJourney = lazy(() => import("@/journeys/home-buying/pages/HomeBuyingJourney"));
const EmergencyFundCalculatorPage = lazy(() => import("./pages/EmergencyFundCalculatorPage"));
const HomeAffordabilityCalculatorPage = lazy(() => import("./pages/HomeAffordabilityCalculatorPage"));
const LinksPage = lazy(() => import("./pages/LinksPage"));
const GuidePage = lazy(() => import("./pages/GuidePage"));
const EmbedGalleryPage = lazy(() => import("./pages/EmbedGalleryPage"));
const EmbedFramePage = lazy(() => import("./pages/EmbedFramePage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      {/* Pages inside Layout have their own boundary (see Layout.jsx), so the
          menu and footer stay put while a page loads; this one only covers
          the few routes outside it. */}
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<WealthFluentHomepage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/quizzes" element={<QuizzesPage />} />
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/learn/get-in-control" element={<GetInControlPage />} />
            <Route path="/learn/debt-and-home" element={<DebtAndHomePage />} />
            <Route path="/learn/start-investing" element={<StartInvestingPage />} />
            <Route path="/learn/stay-invested" element={<StayInvestedPage />} />
            <Route path="/learn/protect-your-family" element={<ProtectYourFamilyPage />} />
            <Route path="/learn/how-money-grows" element={<HowMoneyGrowsPage />} />
            <Route path="/learn/:slug" element={<LessonPage />} />
            <Route path="/blog" element={<BlogIndexPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/sip-calculator" element={<SIPCalculatorPage />} />
            <Route path="/emi-calculator" element={<EMICalculatorPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/disclaimer" element={<DisclaimerPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/fd-calculator" element={<FDCalculatorPage />} />
            <Route path="/cagr-calculator" element={<CAGRCalculatorPage />} />
            <Route path="/gst-calculator" element={<GSTCalculatorPage />} />
            <Route path="/rd-calculator" element={<RDCalculatorPage />} />
            <Route path="/gratuity-calculator" element={<GratuityCalculatorPage />} />
            <Route path="/ppf-calculator" element={<PPFCalculatorPage />} />
            <Route path="/hra-calculator" element={<HRACalculatorPage />} />
            <Route path="/swp-calculator" element={<SWPCalculatorPage />} />
            <Route path="/power-of-compounding" element={<PowerOfCompoundingPage />} />
            <Route path="/cost-of-delay-calculator" element={<CostOfDelayCalculatorPage />} />
            <Route path="/lumpsum-calculator" element={<LumpsumCalculatorPage />} />
            <Route path="/step-up-sip-calculator" element={<StepUpSIPCalculatorPage />} />
            <Route path="/retirement-calculator" element={<RetirementCalculatorPage />} />
            <Route path="/calculators" element={<CalculatorsPage />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/fire-calculator" element={<FIRECalculatorPage />} />
            <Route path="/networth-calculator" element={<NetWorthCalculatorPage />} />
            <Route path="/net-worth-percentile" element={<NetWorthPercentilePage />} />
            <Route path="/income-percentile" element={<IncomePercentilePage />} />
            <Route path="/goal-planner" element={<GoalPlannerPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/trips" element={<TripsPage />} />
            <Route path="/financial-profile" element={<FinancialProfilePage />} />
            <Route path="/financial-goal-planner" element={<FinancialGoalPlannerPage />} />
            <Route path="/investment-risk-analyzer" element={<InvestmentRiskAnalyzerPage />} />
            <Route path="/financial-health-checkup" element={<FinancialHealthCheckupPage />} />
            <Route path="/budget-planner" element={<BudgetPlannerPage />} />
            <Route path="/money-calendar" element={<MoneyCalendarPage />} />
            <Route path="/debt-payoff-planner" element={<DebtPayoffPlannerPage />} />
            
            <Route path="/goal-sip" element={<GoalSIPCalculatorPage />} />
            <Route path="/annual-retirement-income" element={<AnnualRetirementIncomePage />} />
            <Route path="/bond-yield-calculator" element={<BondYieldCalculatorPage />} />
            <Route path="/future-value-calculator" element={<FutureValueCalculatorPage />} />
            <Route path="/inflation-calculator" element={<InflationCalculatorPage />} />
            <Route path="/rate-of-return-calculator" element={<RateOfReturnCalculatorPage />} />
            <Route path="/wealth-age-calculator" element={<WealthAgeCalculatorPage />} />
            <Route path="/retirement-investment-tracker" element={<RetirementInvestmentTrackerPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/sitemap" element={<SitemapPage />} />
            <Route path="/verdict" element={<VerdictIndex />} />
            <Route path="/verdict/rent-vs-buy" element={<RentVsBuyPage />} />
            <Route path="/verdict/debt-vs-invest" element={<DebtVsInvestPage />} />
            <Route path="/verdict/lease-vs-buy-car" element={<LeaseVsBuyPage />} />
            <Route path="/verdict/insurance-need" element={<InsuranceNeedPage />} />
            <Route path="/verdict/term-vs-endowment" element={<TermVsEndowmentPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/emergency-fund-calculator" element={<EmergencyFundCalculatorPage />} />
            <Route path="/home-affordability-calculator" element={<HomeAffordabilityCalculatorPage />} />
            {/* Guide pages: content/pages/*.md, one route each (its frontmatter url). */}
            <Route path="/how-am-i-doing-financially-for-my-age" element={<GuidePage />} />
            <Route path="/top-1-percent-income-canada" element={<GuidePage />} />
            <Route path="/top-1-percent-income-usa" element={<GuidePage />} />
            <Route path="/top-1-percent-income-uk" element={<GuidePage />} />
            <Route path="/top-1-percent-income-australia" element={<GuidePage />} />
            <Route path="/am-i-in-the-top-1-percent-globally" element={<GuidePage />} />
            <Route path="/am-i-in-the-top-1-percent-india" element={<GuidePage />} />
            <Route path="/net-worth-by-age-canada" element={<GuidePage />} />
            <Route path="/net-worth-by-age-usa" element={<GuidePage />} />
            <Route path="/net-worth-by-age-uk" element={<GuidePage />} />
            <Route path="/net-worth-by-age-australia" element={<GuidePage />} />
            <Route path="/embed" element={<EmbedGalleryPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          {/* Outside Layout on purpose: a full-bleed "link in bio" poster page,
              not a page someone browses alongside the rest of the site — no
              navbar, footer, cookie banner or guide launcher. */}
          <Route path="/links" element={<LinksPage />} />
          {/* Tools other sites show in an iframe: just the tool, no chrome. */}
          <Route path="/embed/:id" element={<EmbedFramePage />} />
          <Route path="/journeys/home-buying" element={<HomeBuyingJourney />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}