import { Link } from "react-router-dom";
import { ArrowRight, Car, Home, Scale, ShieldCheck, Umbrella } from "lucide-react";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, faqSchema } from "@/components/seo/schema";
import Animated3D from "@/components/ui/Animated3D";
import BalanceScale from "@/components/verdict/BalanceScale";
import VerdictContent from "@/components/verdict/VerdictContent";
import { TONE_COLOR, TONE_COPY } from "@/components/verdict/palette";
import { VERDICT_INDEX } from "@/data/verdictContent";
import scalePoints from "@/data/verdictScalePoints.json";
import { useSettings } from "@/context/SettingsContext";
import { VERDICT_EXAMPLES } from "@/verdict/examples";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";

const COPY = {
  "rent-vs-buy": { Icon: Home, chip: "Rent or buy", title: "Rent vs Buy", description: "Should you buy a home or keep renting and invest the difference?" },
  "debt-vs-invest": { Icon: Scale, chip: "Debt or invest", title: "Pay Off Debt vs Invest", description: "Extra cash each month: should it go to your debt or into the market?" },
  "lease-vs-buy-car": { Icon: Car, chip: "Lease or buy a car", title: "Lease vs Buy a Car", description: "The lower lease payment is obvious. What it costs long-term isn't." },
  "insurance-need": { Icon: ShieldCheck, chip: "Life cover", title: "How Much Term Insurance Do You Need?", description: "Not '10x your income', but the real number from your debts, goals and savings." },
  "term-vs-endowment": { Icon: Umbrella, chip: "Term or endowment", title: "Term Insurance vs Endowment/ULIP", description: "Same premium, two paths: a cheap term plan plus investing, or one bundled policy." },
};
const decisions = VERDICT_EXAMPLES.map((example) => ({ ...example, ...COPY[example.slug] }));
const rentOrBuy = decisions[0];

const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/60 dark:text-[#eef1ec]/60";
const green = "text-[#047857] dark:text-[#34d399]";

// The hero's 3D: the Rent vs Buy tool's opening result on a balance, one
// coin per 10 lakh rupees (finaiw-3d-animation/scripts/verdict_scene.py).
// The labels are HTML over the video, placed from the camera's projection.
function HeroScale({ fmt }) {
  const { buy, rent, values } = scalePoints;
  const label = "skyline-in absolute -translate-x-1/2 whitespace-nowrap rounded-2xl border border-[#111814]/10 bg-[#ffffff]/90 px-3.5 py-2 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";
  const side = (point, item, wins) => (
    <div className={label} style={{ left: `${point.under[0] * 100}%`, top: `${point.under[1] * 100 + 2}%` }}>
      <p className={`text-[12px] font-semibold ${muted}`}>{item.label}</p>
      <p className={`font-mono-tech text-[15px] font-semibold tabular-nums ${wins ? green : ink}`}>{fmt(item.value)}</p>
    </div>
  );
  return (
    <div className="hidden lg:block">
      <div className="relative -mr-4">
        <Animated3D
          name="verdict-scale"
          label={`3D balance weighing the Rent vs Buy example: ${values.buyCoins} coins on the buying side and ${values.rentCoins} on the renting and investing side, tipping towards renting.`}
          fade="radial-gradient(52% 60% at 50% 48%, #000 68%, transparent 100%)"
        />
        {side(buy, rentOrBuy.a, rentOrBuy.a.value > rentOrBuy.b.value)}
        {side(rent, rentOrBuy.b, rentOrBuy.b.value > rentOrBuy.a.value)}
      </div>
      <p className={`-mt-6 text-center text-[13px] leading-5 ${muted}`}>
        What you&apos;d be worth: {rentOrBuy.setup(fmt)}. One coin is {fmt(values.coin)}.
        <br />
        <Link to="/verdict/rent-vs-buy" className={`font-semibold underline decoration-current/30 underline-offset-4 ${green}`}>
          Try it with your numbers
        </Link>
      </p>
    </div>
  );
}

function DecisionCard({ d, fmt, wide }) {
  const { Icon } = d;
  const tone = TONE_COLOR[d.tone];
  const aWins = d.a.value >= d.b.value;
  const amount = (item, wins, align) => (
    <div className={`min-w-0 ${align}`}>
      <p className={`text-[12.5px] ${muted}`}>{item.label}</p>
      <p className={`font-mono-tech text-[14.5px] font-semibold tabular-nums ${wins ? green : ink}`}>{fmt(item.value)}</p>
    </div>
  );
  return (
    <Link
      to={`/verdict/${d.slug}`}
      className={`group flex flex-col rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-6 transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-[0_24px_48px_-24px_rgba(10,40,30,0.45)] motion-reduce:hover:translate-y-0 dark:border-[#eef1ec]/10 dark:bg-[#0f1714] ${wide ? "lg:col-span-3" : "lg:col-span-2"}`}
    >
      <div className="flex items-start gap-3.5">
        <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-[linear-gradient(135deg,#059669,#047857)] text-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.5)]">
          <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className={`font-display text-[20px] font-bold leading-snug tracking-[-0.01em] ${ink}`}>{d.title}</h2>
          <p className={`mt-1 text-[14px] leading-6 ${muted}`}>{d.description}</p>
        </div>
      </div>

      <div className="mt-auto pt-5">
        <div className="rounded-xl bg-[#f6f7f3] px-4 pb-4 pt-3 dark:bg-[#0b1210]">
          <p className={`text-[12.5px] leading-5 ${muted}`}>{d.setup(fmt)}</p>
          <BalanceScale a={d.a.value} b={d.b.value} className="mx-auto mt-2 w-full max-w-[230px]" />
          <div className="mt-2 flex items-start justify-between gap-4">
            {amount(d.a, aWins, "")}
            {amount(d.b, !aWins, "text-right")}
          </div>
        </div>
        <div className="mt-4" style={{ "--tone-l": tone.light, "--tone-d": tone.dark }}>
          <p className="tone-text text-[12.5px] font-semibold">{TONE_COPY[d.tone]}</p>
          <p className={`font-display mt-0.5 text-[17px] font-bold leading-snug ${ink}`}>{d.headline(fmt)}</p>
        </div>
        <span className={`mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold ${green}`}>
          Try your numbers <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export default function VerdictIndex() {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(exampleAmount(v, settings.currency), settings.currency, settings.compactNumbers);

  return (
    <div className="relative overflow-hidden bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[820px] rounded-full bg-[radial-gradient(closest-side,rgba(233,168,35,0.16),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.10),transparent)]"
      />
      <Seo
        title="Rent vs Buy, Debt vs Invest – Money Decision Tools"
        description="Real answers to rent vs buy, pay off debt vs invest, lease vs buy a car, how much term insurance you need, and term vs endowment — math shown. Free."
        path="/verdict"
        keywords="rent vs buy calculator, pay off debt vs invest, lease vs buy car, term insurance calculator, term vs endowment, financial decision tool"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Verdict", path: "/verdict" },
          ]),
          faqSchema(VERDICT_INDEX.faqs.map((f) => ({ question: f.q, answer: f.a }))),
        ]}
      />

      <section className="relative mx-auto grid max-w-[1240px] items-center gap-8 px-5 pb-10 pt-14 sm:px-8 lg:grid-cols-[1fr_560px] lg:px-10 lg:pt-8">
        <div>
          <span className={`inline-flex items-center rounded-full bg-[#047857]/10 px-3.5 py-1.5 text-[13px] font-semibold dark:bg-[#34d399]/12 ${green}`}>
            5 big decisions · your numbers · no sign-up
          </span>
          <h1 className={`font-display mt-5 text-[clamp(38px,5vw,60px)] font-extrabold leading-[1.03] tracking-[-0.035em] ${ink}`}>
            You don&apos;t need a calculator. <span className={green}>You need a verdict.</span>
          </h1>
          <p className="mt-5 max-w-[52ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
            Rent or buy. Pay off debt or invest. Most calculators hand you a number and leave you to figure out what it
            means. These five run both paths with your numbers and tell you which side wins.
          </p>
          <p className={`mt-7 text-[14px] font-semibold ${ink}`}>What are you deciding?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {decisions.map(({ slug, chip, Icon }) => (
              <Link
                key={slug}
                to={`/verdict/${slug}`}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#111814]/12 bg-[#ffffff] px-4 text-[14px] font-semibold text-[#111814]/80 transition hover:-translate-y-0.5 hover:border-[#047857]/45 hover:text-[#047857] dark:border-[#eef1ec]/12 dark:bg-[#111a16] dark:text-[#eef1ec]/80 dark:hover:text-[#34d399]"
              >
                <Icon size={16} aria-hidden="true" className={green} />
                {chip}
              </Link>
            ))}
          </div>
        </div>
        <HeroScale fmt={fmt} />
      </section>

      <div className="relative mx-auto max-w-[1240px] px-5 pb-20 sm:px-8 lg:px-10">
        <p className={`max-w-[62ch] text-[14.5px] leading-6 ${muted}`}>
          Each scale shows the result at the numbers the tool opens with. Yours can come out the other way, so change them.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {decisions.map((d, i) => (
            <DecisionCard key={d.slug} d={d} fmt={fmt} wide={i < 2} />
          ))}
        </div>

        <VerdictContent content={VERDICT_INDEX} className="mx-auto mt-16 max-w-[860px] space-y-12" />
      </div>
    </div>
  );
}
