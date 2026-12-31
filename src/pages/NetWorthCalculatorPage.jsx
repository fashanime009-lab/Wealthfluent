import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";
import { formatCurrency } from "../utils/currency";
import { calcLinkClass, calcStrongClass } from "@/components/calculators/calcStyles";
import Seo from "@/components/seo/Seo";
import { calculatorSchema, faqSchema, howToSchema } from "@/components/seo/schema";
import NetWorthTool from "@/components/net-worth/NetWorthTool";
import WorthScene from "@/components/net-worth/WorthScene";
import { scaledTo } from "@/services/tools/netWorthBook";
import { green, ink, muted } from "@/components/plan/styles";
import CalcSection from "@/components/calculators/CalcSection";
import RelatedLinks from "@/components/calculators/RelatedLinks";
import CalcBenefitGrid from "@/components/calculators/CalcBenefitGrid";
import VerdictFAQ from "@/components/verdict/VerdictFAQ";

const FAQ_ITEMS = [
  { q: "How do I calculate my net worth?", a: "Add up everything you own (cash, savings, investments, retirement accounts, property and vehicles at today's value), then subtract everything you owe (home loan, car loan, credit cards, other loans). The result is your net worth." },
  { q: "Should I include my home in net worth?", a: "Yes, as an asset at its current market value, with any outstanding mortgage counted as a liability. Some people track net worth with and without the primary home separately, since it's illiquid and not usually meant to be sold." },
  { q: "Is a negative net worth bad?", a: "Common early in careers — student loans or a recent home purchase can put net worth below zero temporarily. What matters is the trend: is it moving toward positive over time?" },
  { q: "How often should I recalculate my net worth?", a: "Quarterly or annually is enough for most people. Checking daily or weekly just tracks market noise rather than genuine progress." },
  { q: "Should I include my car?", a: "Yes, at what you could sell it for today, not what you paid. Cars lose value every year, so update the figure each time you recalculate. Any car loan goes in liabilities." },
  { q: "Do retirement accounts count towards net worth?", a: "Yes. Provident fund, pension and other retirement balances are your money, even if you can't withdraw them freely yet. This calculator counts them as partly liquid, since getting at them early usually means rules, penalties or a wait." },
  { q: "What is a good net worth for my age?", a: "Compare yourself with the median for your age group and country, not the average, which a few very wealthy households pull up. Our net worth by age guides show the latest survey figures. More important than any benchmark is whether your own net worth rises from one year to the next." },
];

export default function NetWorthCalculatorPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const inr = scaledTo(currency);

  // Worked examples for the body copy.
  const exampleAssets = inr(5000000);
  const exampleDebts = inr(2000000);
  const exampleHome = inr(5000000);
  const exampleLoan = inr(3500000);

  return (
    <>
      <Seo
        title="Net Worth Calculator: Calculate Your Net Worth in 1 Minute (Free)"
        appendSiteName={false}
        description="Free net worth calculator. Add what you own, subtract what you owe, and see your net worth instantly, in any currency. No sign-up, nothing leaves your device."
        path="/networth-calculator"
        keywords="net worth calculator, financial health, assets, liabilities, debt ratio"
        jsonLd={[
        calculatorSchema({
          name: "Net Worth Calculator",
          description: "Free net worth calculator. Add what you own, subtract what you owe, and see your net worth instantly, in any currency. No sign-up, nothing leaves your device.",
          path: "/networth-calculator",
        }),
        faqSchema(FAQ_ITEMS.map((f) => ({ question: f.q, answer: f.a }))),
        howToSchema({
          name: "How to Use the Net Worth Calculator",
          description: "Calculate your net worth by listing all your assets and liabilities.",
          steps: [
            { name: "Enter your assets", text: "Enter every asset you own — bank balances, investments, retirement accounts, real estate and more — under what you own, or add a row for it." },
            { name: "Enter your liabilities", text: "Enter everything you owe — loans, credit card dues, taxes and other bills — under What you owe." },
            { name: "View your result instantly", text: "The calculator instantly shows your net worth, debt-to-asset ratio and how much of it you could turn into cash." },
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
              <span className={`inline-flex rounded-full bg-[#047857]/10 px-3.5 py-1.5 text-[13px] font-semibold dark:bg-[#34d399]/12 ${green}`}>Where you stand · works worldwide</span>
              <h1 className={`font-display mt-4 text-[clamp(38px,5.4vw,60px)] font-extrabold leading-[1.02] tracking-[-0.035em] ${ink}`}>
                Net Worth <span className={green}>Calculator</span>
              </h1>
              <p className="mt-4 max-w-[60ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
                Add what you own, take away what you owe, and see what&apos;s really yours. Your list stays on this device, so you can come back and see if it&apos;s going up.
              </p>
            </div>
            <WorthScene currency={currency} />
          </div>

          <NetWorthTool />

          <p className={`mt-6 max-w-[80ch] text-[12.5px] leading-5 ${muted}`}>
            Your net worth is only as accurate as the values you enter. Use what each asset could be sold for today, and
            every amount still owed.
          </p>

          {/* SEO Content */}
          <div className="mt-16">

            <CalcSection title="What Is Net Worth?">
              <p>
                Net worth is the difference between your total assets (what you own) and total liabilities (what you owe).
                A positive net worth indicates financial health, while a negative one suggests you owe more than you own.
                Tracking your net worth over time helps you measure progress toward financial goals.
              </p>
            </CalcSection>

            <CalcSection title="How to calculate your net worth">
              <p>
                <strong className={calcStrongClass}>Net worth = total assets − total liabilities</strong>
              </p>
              <ol className="list-decimal space-y-2 pl-5">
                <li>List everything you own at today&apos;s value.</li>
                <li>List everything you owe.</li>
                <li>Subtract what you owe from what you own.</li>
              </ol>
              <p>
                For example, assets of {formatCurrency(exampleAssets, currency)} − debts of {formatCurrency(exampleDebts, currency)} = a net
                worth of {formatCurrency(exampleAssets - exampleDebts, currency)}.
              </p>
              <p>
                Negative is common early on, especially with a home or education loan. What matters is that it rises each year.
              </p>
            </CalcSection>

            <CalcSection title="What to count as an asset, and at what value">
              <p>
                Count everything you own that has a cash value, at the price it would sell for today, not what you
                paid:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li><strong className={calcStrongClass}>Cash and deposits:</strong> bank balances, fixed and recurring deposits, at their current balance.</li>
                <li><strong className={calcStrongClass}>Investments:</strong> shares and mutual funds at today's market value, from your latest statement.</li>
                <li><strong className={calcStrongClass}>Retirement accounts:</strong> provident fund, pension and similar balances.</li>
                <li><strong className={calcStrongClass}>Property:</strong> what similar homes nearby sell for, not the price you bought at.</li>
                <li><strong className={calcStrongClass}>Gold and jewellery:</strong> the value of the metal, not the price paid with making charges.</li>
                <li><strong className={calcStrongClass}>Insurance policies:</strong> only the surrender value of savings-type policies; a term plan has none.</li>
                <li><strong className={calcStrongClass}>Vehicles:</strong> resale value, which falls every year.</li>
              </ul>
              <p>
                Leave out everyday belongings like furniture, phones and clothes: they're hard to sell for much, and
                including them makes your net worth look bigger than it is.
              </p>
            </CalcSection>

            <CalcSection title="What to count as a liability">
              <p>
                Include the outstanding balance of every debt, not the monthly payment: home, car, personal and
                education loans, your full credit card balance, money borrowed from family, and taxes or bills
                that are due. If you own a home worth {formatCurrency(exampleHome, currency)} with{" "}
                {formatCurrency(exampleLoan, currency)} still owed on it, the home adds{" "}
                {formatCurrency(exampleHome - exampleLoan, currency)} to your net worth, not the full value.
              </p>
            </CalcSection>

            <CalcSection title="Liquid, partly liquid and illiquid assets">
              <p>
                Two people with the same net worth can be in very different positions. If most of yours is in a
                house, you can't use it to pay a hospital bill next week. The list above groups your
                assets by how quickly they turn into cash:
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li><strong className={calcStrongClass}>Liquid:</strong> bank balances, deposits, shares and mutual funds you can sell within days.</li>
                <li><strong className={calcStrongClass}>Partly liquid:</strong> retirement accounts, bonds, small-savings schemes, gold and policies with a surrender value, which can be cashed but with lock-ins, penalties or waiting periods. Cars count here too.</li>
                <li><strong className={calcStrongClass}>Illiquid:</strong> property, a stake in a business, art, annuities and pension funds, which can take months to sell or can't be cashed at all.</li>
              </ul>
              <p>
                A healthy position has enough liquid assets to cover an emergency fund of several months'
                expenses, which the{" "}
                <Link to="/emergency-fund-calculator" className={calcLinkClass}>
                  Emergency Fund Calculator
                </Link>{" "}
                works out.
              </p>
            </CalcSection>

            <CalcSection title="Debt-to-asset ratio">
              <p>
                The debt-to-asset ratio shows what share of everything you own is financed by debt. It's often high
                just after buying a home with a loan, and should fall steadily as you repay it. Above 50%, more than
                half of what you own is borrowed, which leaves little room if your income drops or property prices
                fall. Watch the direction over time more than any single reading.
              </p>
            </CalcSection>

            <CalcSection title="How does your net worth compare?">
              <p>
                Once you have your number, see how it stacks up. The{" "}
                <Link to="/net-worth-percentile" className={calcLinkClass}>
                  Global Net Worth Percentile Calculator
                </Link>{" "}
                ranks it against the world's adults. For comparisons by age, see{" "}
                <Link to="/blog/net-worth-by-age" className={calcLinkClass}>
                  net worth by age
                </Link>{" "}
                for global figures, or by country in{" "}
                <Link to="/net-worth-by-age-usa" className={calcLinkClass}>
                  the US
                </Link>
                ,{" "}
                <Link to="/net-worth-by-age-uk" className={calcLinkClass}>
                  the UK
                </Link>
                ,{" "}
                <Link to="/net-worth-by-age-australia" className={calcLinkClass}>
                  Australia
                </Link>{" "}
                and{" "}
                <Link to="/net-worth-by-age-canada" className={calcLinkClass}>
                  Canada
                </Link>
                . And the{" "}
                <Link to="/how-am-i-doing-financially-for-my-age" className={calcLinkClass}>
                  5-point financial check for your age
                </Link>{" "}
                puts net worth next to four other numbers that matter.
              </p>
            </CalcSection>

            <CalcSection title="How to Use This Calculator">
              <ol className="list-decimal space-y-2 pl-5">
                <li>Press Start my own list, then fill in what you have. Add or remove rows as you need.</li>
                <li>Your net worth and debt ratio update as you type.</li>
                <li>Your list is saved on this device. Come back every few months to see if it&apos;s rising.</li>
              </ol>
            </CalcSection>

            <CalcSection title="Why Track Net Worth">
              <CalcBenefitGrid
                items={[
                  { title: "The One Number That Matters Most", text: "Income tells you what's coming in; net worth tells you what you've actually kept and built. It's the single clearest scoreboard for whether your financial decisions are working." },
                  { title: "Reveals Debt Trends Early", text: "Checking net worth periodically surfaces a growing liabilities problem — like rising credit card balances — well before it becomes a crisis." },
                  { title: "Not the Same as Income", text: "A high earner with heavy debt and no savings can have a lower net worth than a modest earner who saves consistently — net worth measures accumulation, not paycheck size." },
                  { title: "A Trend, Not a Snapshot", text: "A single net worth number matters less than its direction. Recalculating quarterly or annually shows whether your overall financial position is genuinely improving." },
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
