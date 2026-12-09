import { Link } from "react-router-dom";
import { Flame, Landmark, TrendingUp, Wallet } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { sipFutureValue, emiBreakdown } from "@/utils/projections";
import { CATEGORY_DATA, TOTAL_CALCULATORS } from "@/data/calculators";
import useExampleCurrency from "@/hooks/useExampleCurrency";
import useTilt from "@/hooks/useTilt";
import GrowthChart from "../GrowthChart";
import { CATEGORY_COLORS } from "@/data/categoryColors";
import { assumptionsFor, defaultFor } from "@/data/calculatorDefaults";
import Animated3D from "@/components/ui/Animated3D";
import SectionHead from "../SectionHead";

// The two spotlight examples used fixed rupee figures (₹5,000 a month,
// ₹30 lakh) for every currency, so a dollar visitor saw "$5,000/mo ...
// grows to $2,522,880" and a "$3,000,000" loan. They now come from each
// currency's own calculator defaults and assumptions. INR is unchanged:
// ₹5,000/mo at 12% for 15 years, and ₹30 lakh (60% of the EMI page's
// ₹50 lakh default) at 8.5% for 20 years.
function spotlightExamples(currency) {
  return {
    sipMonthly: defaultFor("sip", "monthly", currency),
    sipYears: defaultFor("sip", "years", currency),
    sipRate: assumptionsFor(currency).equityReturn,
    emiPrincipal: Math.round(defaultFor("emi", "loan", currency) * 0.6),
    emiRate: defaultFor("emi", "rate", currency),
    emiYears: defaultFor("emi", "years", currency),
  };
}

// Only "loan" carries a category color and its own instrument panel so
// far — the rest pick theirs up in the same pass once this one's
// approved (see design.md).
//
// Pulled from the same CATEGORY_DATA the /calculators listing renders,
// rather than a separate hardcoded copy — a second copy is exactly how
// this homepage section and the listing page drifted out of sync before
// (titles, descriptions and example math all duplicated by hand).
const ALL_CALCULATORS = Object.values(CATEGORY_DATA).flatMap((c) => c.calculators);
const findCalc = (route) => ALL_CALCULATORS.find((c) => c.route === route);
// Each with its category (for the colour) and an icon.
const REST = [
  { ...findCalc("/fire-calculator"), category: "retirement", Icon: Flame },
  { ...findCalc("/networth-calculator"), category: "wealth", Icon: Wallet },
  { ...findCalc("/cagr-calculator"), category: "investment", Icon: TrendingUp },
  { ...findCalc("/fd-calculator"), category: "loan", Icon: Landmark },
];

// "₹6,00,000/yr expenses → ₹1,50,00,000 FIRE number" → the inputs, and
// the answer after the last arrow, shown big like the SIP/EMI cards.
function splitExample(text) {
  const i = text.lastIndexOf("→");
  const given = i < 0 ? "" : text.slice(0, i).trim();
  const rest = (i < 0 ? text : text.slice(i + 1)).trim();
  // "14.9% CAGR" → big "14.9%" + small "CAGR"
  const [answer, ...words] = rest.split(" ");
  return { given, answer, unit: words.join(" ") };
}

export default function CalculatorsSection() {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  const { inr } = useExampleCurrency();
  const { ref: sipRef, style: sipStyle, onPointerMove: onSipMove, onPointerLeave: onSipLeave } = useTilt();
  const { ref: emiRef, style: emiStyle, onPointerMove: onEmiMove, onPointerLeave: onEmiLeave } = useTilt();
  const loan = CATEGORY_COLORS.loan;

  const {
    sipMonthly: SIP_MONTHLY,
    sipYears: SIP_YEARS,
    sipRate: SIP_RATE,
    emiPrincipal: EMI_PRINCIPAL,
    emiRate: EMI_RATE,
    emiYears: EMI_YEARS,
  } = spotlightExamples(settings.currency);

  const sipValue = sipFutureValue(SIP_MONTHLY, SIP_YEARS, SIP_RATE);
  // 16 points at most; cheap enough to rebuild on every render.
  const sipSeries = [];
  for (let y = 0; y <= SIP_YEARS; y++) sipSeries.push(sipFutureValue(SIP_MONTHLY, y, SIP_RATE));

  const { emi, totalPayment, totalInterest } = emiBreakdown(EMI_PRINCIPAL, EMI_RATE, EMI_YEARS);
  const principalShare = (EMI_PRINCIPAL / totalPayment) * 100;

  return (
    <section className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
      <SectionHead
        eyebrow="Calculators"
        title={`${TOTAL_CALCULATORS} free calculators. Every one shows real maths.`}
        link={{ to: "/calculators", label: `See all ${TOTAL_CALCULATORS}` }}
      />

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* SIP: the most used calculator, with the same 3D coin stacks as
            its own page (its INR default: 5,000 a month at 12% for 15
            years; at that rate the split between money in and growth is
            the same in every currency). */}
        <Link
          to="/sip-calculator"
          ref={sipRef}
          onPointerMove={onSipMove}
          onPointerLeave={onSipLeave}
          style={sipStyle}
          className="group relative block overflow-hidden rounded-2xl bg-[radial-gradient(520px_320px_at_85%_20%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-6 shadow-[0_30px_50px_-30px_rgba(0,0,0,0.6)] sm:p-8"
        >
          <div className="grid items-center gap-2 lg:grid-cols-[1fr_340px]">
            <div>
              <span className="inline-block rounded-full bg-[#34d399]/12 px-3 py-1 text-[12px] font-semibold text-[#34d399]">
                Most used
              </span>
              <h3 className="font-display mt-3 text-[24px] font-extrabold tracking-[-0.01em] text-[#eef1ec] sm:text-[28px]">
                SIP Calculator
              </h3>
              <p className="mt-2 max-w-[34ch] text-[14px] leading-6 text-[#eef1ec]/60">
                What a recurring monthly investment grows to.
              </p>
              <p className="mt-6 text-[12.5px] text-[#eef1ec]/55">
                {fmt(SIP_MONTHLY)}/mo at {SIP_RATE}% for {SIP_YEARS} years grows to
              </p>
              <p className="font-mono-tech mt-1 text-[34px] font-medium leading-none tabular-nums text-[#34d399] sm:text-[40px]">
                {fmt(Math.round(sipValue))}
              </p>
              <div className="mt-4 lg:hidden">
                <GrowthChart series={sipSeries} height={64} />
              </div>
              <span className="mt-6 inline-flex h-10 items-center rounded-xl bg-[#34d399] px-4 text-[13.5px] font-semibold text-[#052e22] transition group-hover:bg-[#6ee7b7]">
                Open calculator →
              </span>
            </div>
            <Animated3D
              name="sip-calculator"
              label="3D coin stacks: green coins are money put in, gold coins are growth, at years 3, 6, 9, 12 and 15."
              className="-my-8 -mr-6"
            />
          </div>
        </Link>

        <Link
          to="/emi-calculator"
          ref={emiRef}
          onPointerMove={onEmiMove}
          onPointerLeave={onEmiLeave}
          style={emiStyle}
          className="group block rounded-2xl bg-[radial-gradient(420px_300px_at_85%_15%,#1b2c55_0%,#0d1530_60%,#0b1220_100%)] p-6 shadow-[0_30px_50px_-30px_rgba(0,0,0,0.6)] sm:p-8"
        >
          <span className="inline-block rounded-full px-3 py-1 text-[12px] font-semibold" style={{ color: loan.bright, background: `${loan.bright}1f` }}>
            {loan.name}
          </span>
          <h3 className="font-display mt-3 text-[24px] font-extrabold tracking-[-0.01em] text-[#eef1ec] sm:text-[28px]">EMI Calculator</h3>
          <p className="mt-2 max-w-[32ch] text-[14px] leading-6 text-[#eef1ec]/60">
            Monthly payments for a home, car, or personal loan.
          </p>
          <p className="mt-6 text-[12.5px] text-[#eef1ec]/55">
            {fmt(EMI_PRINCIPAL)} at {EMI_RATE}% for {EMI_YEARS} years, monthly payment
          </p>
          <p className="font-mono-tech mt-1 text-[34px] font-medium leading-none tabular-nums sm:text-[40px]" style={{ color: loan.bright }}>
            {fmt(Math.round(emi))}
          </p>
          <div className="mt-5">
            <div className="flex h-[10px] overflow-hidden rounded-full bg-[#eef1ec]/12">
              <div style={{ width: `${principalShare}%`, backgroundColor: loan.bright }} />
              <div className="flex-1 bg-[#eef1ec]/25" />
            </div>
            <div className="mt-2.5 flex items-baseline justify-between text-[12px] text-[#eef1ec]/60">
              <span>Principal {fmt(EMI_PRINCIPAL)}</span>
              <span>Interest {fmt(Math.round(totalInterest))}</span>
            </div>
          </div>
          <span className="mt-6 inline-flex h-10 items-center rounded-xl px-4 text-[13.5px] font-semibold text-[#0b1220]" style={{ background: loan.bright }}>
            Open calculator →
          </span>
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {REST.map(({ Icon, ...calc }) => {
          const cat = CATEGORY_COLORS[calc.category];
          const { given, answer, unit } = splitExample(calc.example({ inr, fmt }));
          return (
            <Link
              key={calc.route}
              to={calc.route}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#111814]/10 bg-[#ffffff] p-5 transition hover:-translate-y-1 hover:shadow-[0_22px_40px_-26px_rgba(10,40,60,0.5)] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]"
              style={{ "--tone-l": cat.light, "--tone-d": cat.bright }}
            >
              {/* Category-coloured glow and top edge */}
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1" style={{ background: cat.light }} />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-[0.13] blur-[2px] transition group-hover:opacity-25"
                style={{ background: cat.light }}
              />

              <div className="relative flex items-center justify-between">
                <span
                  className="grid h-11 w-11 place-items-center rounded-xl text-white shadow-[0_8px_16px_-8px_rgba(0,0,0,0.45)]"
                  style={{ background: `linear-gradient(135deg, ${cat.bright}, ${cat.light})` }}
                >
                  <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className="tone-text text-[11.5px] font-semibold">{cat.name}</span>
              </div>

              <h3 className="font-display relative mt-4 text-[18px] font-bold text-[#111814] dark:text-[#eef1ec]">{calc.title}</h3>
              <p className="relative mt-1 text-[13px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">{calc.desc}</p>

              <div className="relative mt-auto pt-5">
                <div className="rounded-xl bg-[#111814]/[0.035] p-3.5 dark:bg-[#eef1ec]/[0.05]">
                  {given && (
                    <p className="font-mono-tech text-[11.5px] leading-5 text-[#111814]/55 dark:text-[#eef1ec]/50">{given}</p>
                  )}
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-2 leading-tight">
                    <span className="tone-text font-mono-tech text-[20px] font-semibold tabular-nums">{answer}</span>
                    {unit && <span className="text-[12px] font-medium text-[#111814]/55 dark:text-[#eef1ec]/50">{unit}</span>}
                  </p>
                </div>
                <span className="mt-3 flex items-center justify-between text-[13px] font-semibold text-[#111814]/70 dark:text-[#eef1ec]/70">
                  Open calculator
                  <span
                    aria-hidden="true"
                    className="grid h-8 w-8 place-items-center rounded-full text-white transition group-hover:translate-x-0.5"
                    style={{ background: cat.light }}
                  >
                    →
                  </span>
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
