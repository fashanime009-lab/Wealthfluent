import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Seo, { SITE_URL } from "@/components/seo/Seo";
import ShareResult from "@/components/share/ShareResult";
import { drawVerdictShareCard } from "@/components/share/drawVerdictShareCard";
import { breadcrumbSchema, faqSchema } from "@/components/seo/schema";
import Animated3D from "@/components/ui/Animated3D";
import SliderField from "@/components/calculators/SliderField";
import FlipCard from "@/components/verdict/FlipCard";
import MoreInputs from "@/components/verdict/MoreInputs";
import VerdictPanel from "@/components/verdict/VerdictPanel";
import VerdictLines from "@/components/verdict/VerdictLines";
import VerdictContent from "@/components/verdict/VerdictContent";
import { LEASE_VS_BUY } from "@/data/verdictContent";
import carPoints from "@/data/leaseBuyPoints.json";
import { calculateLeaseVsBuy, leaseVsBuyTippingPoints } from "@/verdict/logic/leaseVsBuy";
import { VERDICT_DEFAULTS } from "@/verdict/defaults";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";
import { useSettings } from "@/context/SettingsContext";

const D = VERDICT_DEFAULTS.leaseVsBuy;
const EXAMPLE = calculateLeaseVsBuy(D);

const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/60 dark:text-[#eef1ec]/60";
const green = "text-[#047857] dark:text-[#34d399]";
const card = "rounded-2xl border border-[#111814]/10 bg-[#ffffff] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]";

// The hero's 3D: the opening example year by year. Coins on the left are what
// the buyer owns (the car's value minus the loan), on the right what the
// lessee has invested, 25,000 rupees each. When the lease ends that car drives
// away (finaiw-3d-animation/scripts/leasebuy_scene.py). Labels are HTML over
// the video, placed from the camera's projection.
function HeroCars({ money }) {
  const { carA, coinsA, carB, coinsB, unit, coinCountA, coinCountB } = carPoints;
  const chip =
    "skyline-in absolute -translate-x-1/2 -translate-y-[115%] whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-2.5 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";
  const label = (point, text, value, strong) => (
    <div className={chip} style={{ left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }}>
      <p className={`text-[11.5px] font-semibold leading-4 ${muted}`}>{text}</p>
      {value && <p className={`font-mono-tech text-[13px] font-semibold leading-5 tabular-nums ${strong ? green : ink}`}>{value}</p>}
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -my-4">
        <Animated3D
          name="lease-buy-cars"
          label={`3D view of the example. The buyer keeps the car and ends with ${coinCountA} coins. The leased car drives away and the lessee has ${coinCountB} coins.`}
          fade="radial-gradient(54% 60% at 50% 50%, #000 72%, transparent 100%)"
        />
        {label(carA, "Keeps the car")}
        {label(coinsA, "Buyer owns", money(EXAMPLE.buyerNetWorth), EXAMPLE.winner === "buy")}
        {label(coinsB, "Lessee has", money(EXAMPLE.lesseeNetWorth), EXAMPLE.winner === "lease")}
        {label(carB, "Car goes back")}
      </div>
      <p className={`relative -mt-6 text-center text-[12.5px] leading-5 ${muted}`}>
        The example below, over {D.years} years. Each coin is {money(unit)}.
      </p>
    </div>
  );
}

export default function LeaseVsBuyPage() {
  const { settings } = useSettings();
  const currency = settings.currency;
  const inr = (rupees) => exampleAmount(rupees, currency);
  const fmt = (v) => formatCurrency(v, currency);
  const content = useMemo(() => LEASE_VS_BUY(currency), [currency]);

  const [carPrice, setCarPrice] = useState(() => inr(D.carPrice));
  const [downPaymentPct, setDownPaymentPct] = useState(D.downPaymentPct);
  const [loanRate, setLoanRate] = useState(D.loanRate);
  const [loanTenureYears, setLoanTenureYears] = useState(D.loanTenureYears);
  const [monthlyLease, setMonthlyLease] = useState(() => inr(D.monthlyLease));
  const [dueAtSigning, setDueAtSigning] = useState(() => inr(D.dueAtSigning));
  const [depreciationPct, setDepreciationPct] = useState(D.depreciationPct);
  const [investReturnPct, setInvestReturnPct] = useState(D.investReturnPct);
  const [years, setYears] = useState(D.years);

  const [result, tips] = useMemo(() => {
    const inputs = { carPrice, downPaymentPct, loanRate, loanTenureYears, monthlyLease, dueAtSigning, depreciationPct, investReturnPct, years };
    return [calculateLeaseVsBuy(inputs), leaseVsBuyTippingPoints(inputs)];
  }, [carPrice, downPaymentPct, loanRate, loanTenureYears, monthlyLease, dueAtSigning, depreciationPct, investReturnPct, years]);

  const buyWins = result.winner === "buy";
  const tie = Math.abs(result.gap) < 1;
  const lead = tie ? "It's a tie. The gap is" : buyWins ? "Buying wins by" : "Leasing wins by";
  const figure = fmt(Math.abs(result.gap));
  const headline = tie ? "Leasing and buying tie" : `${lead} ${figure}`;

  const reasoning = result.tone === "caution"
    ? "Close enough that either is reasonable. Leasing lets you change cars more easily, buying leaves you with something you own."
    : buyWins
    ? "The car loses value, but it's yours. What it's worth beats what leasing would have let you save and invest."
    : "What leasing lets you save and invest ends up worth more than the car would, after any loan you still owe.";

  const one = (v) => `${v.toFixed(1)}%`;
  const flips = [
    { label: "Lease payment a month", now: fmt(monthlyLease), at: tips.monthlyLease, show: fmt },
    { label: "Value the car loses a year", now: `${depreciationPct}%`, at: tips.depreciationPct, show: one },
    { label: "Loan interest rate", now: `${loanRate}%`, at: tips.loanRate, show: one },
  ];

  return (
    <div className="relative overflow-hidden bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(760px_420px_at_78%_18%,#f6ecd6_0%,#f1ede2_48%,transparent_100%)] dark:bg-[radial-gradient(760px_420px_at_78%_18%,#16271f_0%,#0f1915_50%,transparent_100%)]"
      />
      <Seo
        title="Lease vs Buy a Car Calculator – Which Costs Less?"
        description="Should you lease or buy your next car? Compares real net worth over time, not just the monthly payment. Free calculator, no signup."
        path="/verdict/lease-vs-buy-car"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Verdict", path: "/verdict" },
            { name: "Lease vs Buy a Car Calculator", path: "/verdict/lease-vs-buy-car" },
          ]),
          faqSchema(content.faqs.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <div className="relative mx-auto max-w-5xl px-5 py-12 sm:px-8 lg:px-12 lg:py-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1fr_480px]">
          <div>
            <Link
              to="/verdict"
              className={`inline-flex rounded-full bg-[#047857]/10 px-3 py-1 text-[12.5px] font-semibold transition hover:bg-[#047857]/15 dark:bg-[#34d399]/10 ${green}`}
            >
              Verdict · cars
            </Link>
            <h1 className={`font-display mt-4 text-[40px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[52px] ${ink}`}>
              Lease or buy <span className={green}>your next car?</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[15.5px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
              A lease often costs less each month, but the car goes back at the end. Enter your numbers and see which one
              leaves you better off.
            </p>
          </div>
          <HeroCars money={(rupees) => fmt(inr(rupees))} />
        </div>

        <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:mt-6 lg:grid-cols-[1fr_1.05fr]">
          <div className={`space-y-7 p-6 shadow-[0_20px_40px_-28px_rgba(40,40,20,0.25)] sm:p-7 ${card}`}>
            <SliderField label="Car price" value={carPrice} onChange={setCarPrice} min={inr(300000)} max={inr(8000000)} step={inr(50000)} format={fmt} />
            <SliderField
              label="Lease payment"
              value={monthlyLease}
              onChange={setMonthlyLease}
              min={inr(3000)}
              max={inr(150000)}
              step={inr(500)}
              format={fmt}
              hint={`A month. The loan would cost ${fmt(result.emi)} a month.`}
            />
            <SliderField label="Value the car loses" value={depreciationPct} onChange={setDepreciationPct} min={5} max={30} step={0.5} suffix="%" hint="A year" />
            <SliderField label="Compare after" value={years} onChange={(v) => setYears(Math.round(v))} min={1} max={7} suffix=" yrs" />
            <div className="space-y-3">
              <MoreInputs title="The car loan" summary={`${downPaymentPct}% down, ${loanRate}% interest, ${loanTenureYears} years`}>
                <SliderField label="Down payment" value={downPaymentPct} onChange={setDownPaymentPct} min={0} max={50} suffix="%" />
                <SliderField label="Loan interest rate" value={loanRate} onChange={setLoanRate} min={5} max={16} step={0.1} suffix="%" />
                <SliderField label="Loan length" value={loanTenureYears} onChange={(v) => setLoanTenureYears(Math.round(v))} min={1} max={7} suffix=" yrs" />
              </MoreInputs>
              <MoreInputs title="Lease start and investing" summary={`${fmt(dueAtSigning)} at signing, savings earn ${investReturnPct}%`}>
                <SliderField label="Due at signing" value={dueAtSigning} onChange={setDueAtSigning} min={0} max={inr(500000)} step={inr(5000)} format={fmt} />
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
                  label: "Buy the car",
                  value: result.buyerNetWorth,
                  color: "green",
                  rest: { label: "Loan still owed", value: result.remainingBalance },
                  note: `Car worth ${fmt(result.carResaleValue)}${result.buyerPortfolio >= 1 ? `, plus ${fmt(result.buyerPortfolio)} saved and invested` : ""}`,
                },
                { label: "Lease, invest what you save", value: result.lesseeNetWorth, color: "gold", note: "Savings only. The car goes back." },
              ]}
            />
            {!tie && (
              <FlipCard
                other={buyWins ? "leasing" : "buying"}
                flips={flips}
                note="Extra charges when a lease ends, such as for high mileage or damage, aren't counted here."
              />
            )}
          </div>
        </div>

        <div className={`mt-6 p-6 sm:p-7 ${card}`}>
          <h2 className={`font-display text-[20px] font-bold tracking-[-0.01em] ${ink}`}>What you&apos;d have each year</h2>
          <p className={`mt-1 text-[13.5px] leading-6 ${muted}`}>Buying counts the car minus the loan still owed, plus any savings. Leasing counts savings only.</p>
          <div className="mt-4">
            <VerdictLines
              data={result.series}
              lines={[
                { key: "buy", label: "Buy", color: "green" },
                { key: "lease", label: "Lease", color: "gold" },
              ]}
              fmt={fmt}
              ariaLabel="Value by year"
            />
          </div>
        </div>

        <div className="mt-6">
          <ShareResult
            title="Share this verdict"
            privacyNote="The link goes to this tool and the card shows the verdict headline, never the numbers you entered."
            shareUrl={`${SITE_URL}/verdict/lease-vs-buy-car`}
            shareText={`Lease vs Buy a Car verdict: ${headline}. Run your own numbers:`}
            drawCard={(ctx, size) => drawVerdictShareCard(ctx, size, { label: "Lease vs Buy a Car", headline })}
            fileName="finaiw-lease-vs-buy-car.png"
            analyticsContext="verdict_lease_vs_buy_car"
          />
        </div>

        <VerdictContent content={content} className="mx-auto mt-16 max-w-[860px] space-y-12" />
      </div>
    </div>
  );
}
