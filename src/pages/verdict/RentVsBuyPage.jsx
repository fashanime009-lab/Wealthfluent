import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import Seo, { SITE_URL } from "@/components/seo/Seo";
import ShareResult from "@/components/share/ShareResult";
import { drawVerdictShareCard } from "@/components/share/drawVerdictShareCard";
import { breadcrumbSchema, faqSchema } from "@/components/seo/schema";
import Animated3D from "@/components/ui/Animated3D";
import SliderField from "@/components/calculators/SliderField";
import VerdictPanel from "@/components/verdict/VerdictPanel";
import VerdictLines from "@/components/verdict/VerdictLines";
import VerdictContent from "@/components/verdict/VerdictContent";
import { RENT_VS_BUY } from "@/data/verdictContent";
import towerPoints from "@/data/rentBuyPoints.json";
import { calculateRentVsBuy, rentVsBuyTippingPoints } from "@/verdict/logic/rentVsBuy";
import { VERDICT_DEFAULTS } from "@/verdict/defaults";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import { useSettings } from "@/context/SettingsContext";

const D = VERDICT_DEFAULTS.rentVsBuy;
const EXAMPLE = calculateRentVsBuy(D);

const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/60 dark:text-[#eef1ec]/60";
const green = "text-[#047857] dark:text-[#34d399]";
const card = "rounded-2xl border border-[#111814]/10 bg-[#ffffff] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]";

// The hero's 3D: ten years of the opening example. One floor of the house
// and one coin are each 10 lakh rupees and equally tall. Solid floors are
// what the buyer owns, glass floors what the bank is still owed
// (finaiw-3d-animation/scripts/rentbuy_scene.py). Labels are HTML over the
// video, placed from the camera's projection.
function HeroTowers({ money }) {
  const { own, owed, coins, unit, floors, ownFloors, coinCount } = towerPoints;
  const chip =
    "skyline-in absolute whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-3 py-1.5 shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";
  const label = (point, text, value, place, strong) => (
    <div className={`${chip} ${place}`} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      <p className={`font-mono-tech text-[13.5px] font-semibold leading-5 tabular-nums ${strong ? green : ink}`}>{money(value)}</p>
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -my-4">
        <Animated3D
          name="rent-buy-towers"
          label={`3D house next to a stack of coins, after ${D.years} years of the example. The house has ${floors} floors: ${ownFloors} are owned and ${floors - ownFloors} are still owed to the bank. The renter's stack has ${coinCount} coins of the same height.`}
          fade="radial-gradient(54% 60% at 50% 50%, #000 72%, transparent 100%)"
        />
        {label(owed, "Still the bank's", EXAMPLE.remainingBalance, "-translate-x-[88%] -translate-y-1/2")}
        {label(own, "Buyer owns", EXAMPLE.buyerNetWorth, "-translate-x-[88%] -translate-y-1/2", EXAMPLE.winner === "buy")}
        {label(coins, "Renter has", EXAMPLE.renterNetWorth, "-translate-x-1/3 -translate-y-[130%]", EXAMPLE.winner === "rent")}
      </div>
      <p className={`relative text-center text-[12.5px] leading-5 ${muted}`}>
        The example below, after {D.years} years. Each floor or coin is {money(unit)}.
      </p>
    </div>
  );
}

// Sliders most people leave alone, folded away behind a line that shows
// what they're set to.
function MoreInputs({ title, summary, children }) {
  return (
    <details className="group rounded-xl bg-[#f6f7f3] dark:bg-[#0b1210]">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className={`block text-[14px] font-semibold ${ink}`}>{title}</span>
          <span className={`mt-0.5 block text-[12.5px] leading-5 ${muted}`}>{summary}</span>
        </span>
        <ChevronDown size={18} aria-hidden="true" className={`flex-none transition-transform group-open:rotate-180 ${muted}`} />
      </summary>
      <div className="space-y-7 px-4 pb-5 pt-3">{children}</div>
    </details>
  );
}

export default function RentVsBuyPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const inr = (rupees) => exampleAmount(rupees, currency);
  const fmt = (v) => formatCurrency(v, currency);
  const content = useMemo(() => RENT_VS_BUY(currency), [currency]);

  const [homePrice, setHomePrice] = useState(() => inr(D.homePrice));
  const [downPaymentPct, setDownPaymentPct] = useState(D.downPaymentPct);
  const [loanRate, setLoanRate] = useState(D.loanRate);
  const [loanTenureYears, setLoanTenureYears] = useState(D.loanTenureYears);
  const [monthlyRent, setMonthlyRent] = useState(() => inr(D.monthlyRent));
  const [rentGrowthPct, setRentGrowthPct] = useState(D.rentGrowthPct);
  const [homeAppreciationPct, setHomeAppreciationPct] = useState(D.homeAppreciationPct);
  const [investReturnPct, setInvestReturnPct] = useState(D.investReturnPct);
  const [years, setYears] = useState(D.years);

  const [result, tips] = useMemo(() => {
    const inputs = {
      homePrice, downPaymentPct, loanRate, loanTenureYears, monthlyRent,
      rentGrowthPct, homeAppreciationPct, investReturnPct, maintenancePct: D.maintenancePct, years,
    };
    return [calculateRentVsBuy(inputs), rentVsBuyTippingPoints(inputs)];
  }, [homePrice, downPaymentPct, loanRate, loanTenureYears, monthlyRent, rentGrowthPct, homeAppreciationPct, investReturnPct, years]);

  const buyingWins = result.winner === "buy";
  const lead = buyingWins ? "Buying wins by" : "Renting & investing wins by";
  const figure = fmt(Math.abs(result.gap));
  const headline = `${lead} ${figure}`;
  const other = buyingWins ? "renting" : "buying";

  const reasoning = result.tone === "caution"
    ? "The gap is small enough that either choice is reasonable. It comes down to how much you value owning over flexibility."
    : buyingWins
    ? "The home's growth plus the equity you build outpaces what the same money would likely earn invested elsewhere."
    : "Investing the down payment and the money saved each month outgrows what the home gains.";

  const one = (v) => `${v.toFixed(1)}%`;
  const flips = [
    { label: "Monthly rent", now: fmt(monthlyRent), at: tips.monthlyRent, show: fmt },
    { label: "Home growth a year", now: `${homeAppreciationPct}%`, at: tips.homeAppreciationPct, show: one },
    { label: "Investment return a year", now: `${investReturnPct}%`, at: tips.investReturnPct, show: one },
  ];

  return (
    <div className="relative overflow-hidden bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Rent vs Buy Calculator – Which Wins for You?"
        description="See whether renting and investing the difference beats buying a home over your own time horizon and numbers. Free net-worth simulation, no signup."
        path="/verdict/rent-vs-buy"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Verdict", path: "/verdict" },
            { name: "Rent vs Buy Calculator", path: "/verdict/rent-vs-buy" },
          ]),
          faqSchema(content.faqs.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:px-12 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_440px]">
          <div>
            <Link
              to="/verdict"
              className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}
            >
              Verdict · housing
            </Link>
            <h1 className={`font-display mt-4 text-[40px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[56px] ${ink}`}>
              Rent vs Buy <span className={green}>Calculator</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              Buy a home, or rent and invest the difference? Enter your numbers. We run both paths month by month and
              tell you which one leaves you richer.
            </p>
          </div>
          <HeroTowers money={(rupees) => fmt(inr(rupees))} />
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:mt-6 lg:grid-cols-[1fr_1.05fr]">
          <div className={`space-y-7 p-6 shadow-[0_20px_40px_-28px_rgba(40,40,20,0.25)] sm:p-7 ${card}`}>
            <SliderField label="Home price" value={homePrice} onChange={setHomePrice} min={inr(1500000)} max={inr(50000000)} step={inr(100000)} format={fmt} />
            <SliderField label="Rent for a similar home" value={monthlyRent} onChange={setMonthlyRent} min={inr(5000)} max={inr(200000)} step={inr(1000)} format={fmt} hint="A month" />
            <SliderField label="How long you'd stay" value={years} onChange={(v) => setYears(Math.round(v))} min={3} max={30} suffix=" yrs" />
            <div className="space-y-3">
              <MoreInputs title="Your loan" summary={`${downPaymentPct}% down, ${loanRate}% interest, ${loanTenureYears} years`}>
                <SliderField label="Down payment" value={downPaymentPct} onChange={setDownPaymentPct} min={5} max={50} suffix="%" />
                <SliderField label="Loan interest rate" value={loanRate} onChange={setLoanRate} min={5} max={14} step={0.1} suffix="%" />
                <SliderField label="Loan length" value={loanTenureYears} onChange={(v) => setLoanTenureYears(Math.round(v))} min={5} max={30} suffix=" yrs" />
              </MoreInputs>
              <MoreInputs title="Growth each year" summary={`Home ${homeAppreciationPct}%, rent ${rentGrowthPct}%, investments ${investReturnPct}%`}>
                <SliderField label="Home price growth" value={homeAppreciationPct} onChange={setHomeAppreciationPct} min={0} max={12} step={0.5} suffix="%" />
                <SliderField label="Rent growth" value={rentGrowthPct} onChange={setRentGrowthPct} min={0} max={12} step={0.5} suffix="%" />
                <SliderField label="Investment return" value={investReturnPct} onChange={setInvestReturnPct} min={4} max={18} step={0.5} suffix="%" />
              </MoreInputs>
            </div>
          </div>

          <div className="space-y-5">
            <VerdictPanel
              tone={result.tone}
              lead={lead}
              figure={figure}
              headline={headline}
              reasoning={reasoning}
              fmt={fmt}
              sides={[
                {
                  label: "If you buy",
                  value: result.buyerNetWorth,
                  color: "green",
                  rest: { label: `Home worth ${fmt(result.homeValueAtEnd)}, less a loan of`, value: result.remainingBalance },
                },
                { label: "If you rent and invest", value: result.renterNetWorth, color: "gold" },
              ]}
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.05fr_1fr]">
          <div className={`p-6 sm:p-7 ${card}`}>
            <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What you&apos;d be worth each year</h2>
            <div className="mt-4">
              <VerdictLines
                data={result.series}
                lines={[
                  { key: "buy", label: "Buying", color: "green" },
                  { key: "rent", label: "Renting & investing", color: "gold" },
                ]}
                fmt={fmt}
                ariaLabel="Net worth by year"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className={`p-6 sm:p-7 ${card}`}>
              <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What would flip it to {other}</h2>
              <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>Change one of these, keep the rest, and the two sides tie here.</p>
              <dl className="mt-4 space-y-2.5">
                {flips.map((f) => (
                  <div key={f.label} className="flex items-center justify-between gap-4 rounded-xl bg-[#f6f7f3] px-4 py-3 dark:bg-[#0b1210]">
                    <dt className="min-w-0">
                      <span className={`block text-[13.5px] font-semibold ${ink}`}>{f.label}</span>
                      <span className={`block text-[12.5px] ${muted}`}>Yours: {f.now}</span>
                    </dt>
                    <dd className={`text-right font-semibold tabular-nums ${f.at === null ? `text-[13px] ${muted}` : `font-mono-tech text-[16px] ${green}`}`}>
                      {f.at === null ? "Won't flip it" : f.show(f.at)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <ShareResult
            title="Share this verdict"
            privacyNote="The link goes to this tool and the card shows the verdict headline, never the numbers you entered."
            shareUrl={`${SITE_URL}/verdict/rent-vs-buy`}
            shareText={`Rent vs Buy verdict: ${headline}. Run your own numbers:`}
            drawCard={(ctx, size) => drawVerdictShareCard(ctx, size, { label: "Rent vs Buy", headline })}
            fileName="finaiw-rent-vs-buy.png"
            analyticsContext="verdict_rent_vs_buy"
          />
        </div>

        <VerdictContent content={content} className="mx-auto mt-16 max-w-[860px] space-y-12" />
      </div>
    </div>
  );
}
