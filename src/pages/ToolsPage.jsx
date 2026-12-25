import { Link } from "react-router-dom";
import { ArrowRight, Compass, Globe2 } from "lucide-react";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema } from "@/components/seo/schema";
import Animated3D from "@/components/ui/Animated3D";
import MostPopularRow from "@/components/calculators/MostPopularRow";
import { useSettings } from "@/context/SettingsContext";
import { COUNTRY_GUIDES, COUNTRY_NAMES, CURRENCY_COUNTRY, GUIDES, guideTitle } from "@/data/guides";
import { HEALTH, PLANNING_TOOLS } from "@/data/planningTools";
import dialPoints from "@/data/toolsDialPoints.json";
import { healthLevel } from "@/engine/financialProfile";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";

const HEALTH_LABEL = healthLevel(HEALTH.score).label;

const ink = "text-[#111814] dark:text-[#eef1ec]";
const muted = "text-[#111814]/60 dark:text-[#eef1ec]/60";
const green = "text-[#047857] dark:text-[#34d399]";
const card = "rounded-2xl border border-[#111814]/10 bg-[#ffffff] dark:border-[#eef1ec]/10 dark:bg-[#0f1714]";
const lift =
  "transition duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-[0_24px_48px_-24px_rgba(10,40,30,0.45)] motion-reduce:hover:translate-y-0";

// The hero's 3D: the Health Checkup's opening example. Each pillar is one
// part of the score and the needle ends on their total
// (finaiw-3d-animation/scripts/tools_scene.py). Labels are HTML over the
// video, placed from the camera's projection.
const PILLAR_LABELS = ["Savings", "Emergency", "Debt", "Net worth"]; // short, to fit under the pillars

function HeroDial() {
  const chip =
    "skyline-in absolute -translate-x-1/2 whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90";
  return (
    <div className="hidden lg:block">
      <div className="relative -mr-4">
        <Animated3D
          name="tools-dial"
          label={`3D dial showing the Financial Health Checkup example: ${HEALTH.breakdown.map((p) => `${p.label} ${p.score} of ${p.max}`).join(", ")}, for a total of ${HEALTH.score} out of 100.`}
          fade="radial-gradient(54% 60% at 50% 50%, #000 72%, transparent 100%)"
        />
        <div className={`${chip} px-4 py-1.5`} style={{ left: `${dialPoints.hub[0] * 100}%`, top: `${dialPoints.hub[1] * 100 + 4.5}%` }}>
          <p className={`font-mono-tech text-[20px] font-semibold leading-6 tabular-nums ${ink}`}>{HEALTH.score}/100</p>
        </div>
        {HEALTH.breakdown.map((part, i) => (
          <div
            key={part.label}
            className={`${chip} px-2 py-1`}
            style={{ left: `${dialPoints.parts[i].under[0] * 100}%`, top: `${dialPoints.parts[i].under[1] * 100}%` }}
          >
            <p className={`text-[11px] font-semibold leading-4 ${muted}`}>{PILLAR_LABELS[i]}</p>
            <p className={`font-mono-tech text-[13px] font-semibold leading-4 tabular-nums ${ink}`}>
              {part.score}/{part.max}
            </p>
          </div>
        ))}
      </div>
      <p className={`mt-1 text-center text-[13px] leading-5 ${muted}`}>
        The Health Checkup&apos;s example: four parts add up to {HEALTH.score}, &ldquo;{HEALTH_LABEL}&rdquo;.
        <br />
        <Link to="/financial-health-checkup" className={`font-semibold underline decoration-current/30 underline-offset-4 ${green}`}>
          Get your own score
        </Link>
      </p>
    </div>
  );
}

function ToolCard({ tool, fmt }) {
  const { Icon } = tool;
  return (
    <Link to={tool.path} className={`group flex flex-col p-6 md:last:odd:col-span-2 ${card} ${lift}`}>
      <div className="flex items-start gap-3.5">
        <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-[linear-gradient(135deg,#059669,#047857)] text-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.5)]">
          <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className={`font-display text-[20px] font-bold leading-snug tracking-[-0.01em] ${ink}`}>{tool.title}</h2>
          <p className={`mt-1 text-[14px] leading-6 ${muted}`}>{tool.desc}</p>
        </div>
      </div>
      <div className="mt-auto pt-5">
        <div className="rounded-xl bg-[#f6f7f3] px-4 py-3.5 dark:bg-[#0b1210]">
          <p className={`text-[12.5px] leading-5 ${muted}`}>Example: {tool.setup(fmt)}</p>
          <ul className="mt-3 space-y-2.5">
            {tool.bars(fmt).map((bar) => (
              <li key={bar.label}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className={`text-[13px] ${ink}`}>{bar.label}</span>
                  <span className={`font-mono-tech flex-none text-[13px] font-semibold tabular-nums ${ink}`}>{bar.value}</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#111814]/8 dark:bg-[#eef1ec]/10" aria-hidden="true">
                  <div
                    className={`h-full rounded-full ${(bar.good ?? bar.pct >= 60) ? "bg-[#047857] dark:bg-[#34d399]" : "bg-[#f2c14e]"}`}
                    style={{ width: `${bar.pct}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className={`font-display mt-4 text-[17px] font-bold leading-snug ${ink}`}>{tool.result(fmt)}</p>
        <span className={`mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold ${green}`}>
          Try your numbers <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

export default function ToolsPage() {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(exampleAmount(v, settings.currency), settings.currency, settings.compactNumbers);
  const myCountry = CURRENCY_COUNTRY[settings.currency];

  return (
    <div className="relative overflow-hidden bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[820px] rounded-full bg-[radial-gradient(closest-side,rgba(233,168,35,0.16),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.10),transparent)]"
      />
      <Seo
        title="Free Money Planning Tools: Goals, Risk & Debt"
        description="Free FINAIW planning tools: a budget planner, goal planner, investment risk analyzer, financial health checkup and debt payoff planner. No signup."
        path="/tools"
        keywords="finance tools, goal planner, risk analyzer, financial health checkup, debt payoff planner"
        jsonLd={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools" },
        ])}
      />

      <section className="relative mx-auto grid max-w-[1240px] items-center gap-8 px-5 pb-10 pt-14 sm:px-8 lg:grid-cols-[1fr_560px] lg:px-10 lg:pt-8">
        <div>
          <span className={`inline-flex items-center rounded-full bg-[#047857]/10 px-3.5 py-1.5 text-[13px] font-semibold dark:bg-[#34d399]/12 ${green}`}>
            {PLANNING_TOOLS.length} planning tools · free · no sign-up
          </span>
          <h1 className={`font-display mt-5 text-[clamp(38px,5vw,60px)] font-extrabold leading-[1.03] tracking-[-0.035em] ${ink}`}>
            Finance planning tools <span className={green}>for the whole picture.</span>
          </h1>
          <p className="mt-5 max-w-[52ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
            A calculator answers one question. These look at everything together: all your debts, all your goals, or all
            your finances in one score.
          </p>
          <p className={`mt-7 text-[14px] font-semibold ${ink}`}>What do you want to do?</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PLANNING_TOOLS.map(({ path, chip, Icon }) => (
              <Link
                key={path}
                to={path}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#111814]/12 bg-[#ffffff] px-4 text-[14px] font-semibold text-[#111814]/80 transition hover:-translate-y-0.5 hover:border-[#047857]/45 hover:text-[#047857] dark:border-[#eef1ec]/12 dark:bg-[#111a16] dark:text-[#eef1ec]/80 dark:hover:text-[#34d399]"
              >
                <Icon size={16} aria-hidden="true" className={green} />
                {chip}
              </Link>
            ))}
          </div>
        </div>
        <HeroDial />
      </section>

      <div className="relative mx-auto max-w-[1240px] px-5 pb-20 sm:px-8 lg:px-10">
        <div className="grid gap-4 md:grid-cols-2">
          {PLANNING_TOOLS.map((tool) => (
            <ToolCard key={tool.path} tool={tool} fmt={fmt} />
          ))}
        </div>
        <p className={`mt-4 max-w-[68ch] text-[14px] leading-6 ${muted}`}>
          Not sure where to start? Take the Health Checkup. If debt is the weak part, go to the debt planner next. If
          not, plan your goals, then check your risk level before you invest.
        </p>

        <section className="mt-16">
          <h2 className={`font-display text-[clamp(26px,3.4vw,36px)] font-extrabold tracking-[-0.025em] ${ink}`}>
            Where do you <span className={green}>stand?</span>
          </h2>
          <p className={`mt-2 max-w-[60ch] text-[15px] leading-7 ${muted}`}>
            Guides with a quick check built in, so you can compare your own numbers.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {GUIDES.map((guide, i) => {
              const Icon = i === 0 ? Compass : Globe2;
              return (
                <Link key={guide.to} to={guide.to} className={`group flex items-start gap-3.5 p-6 ${card} ${lift}`}>
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl bg-[#f2c14e]/25 text-[#8a5a00] dark:bg-[#f2c14e]/15 dark:text-[#f2c14e]">
                    <Icon size={20} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className={`font-display block text-[18px] font-bold leading-snug ${ink}`}>{guide.title}</span>
                    <span className={`mt-1 block text-[14px] leading-6 ${muted}`}>{guide.desc}</span>
                  </span>
                </Link>
              );
            })}
            {COUNTRY_GUIDES.map(({ topic, desc, links }) => (
              <div key={topic} className={`p-6 ${card}`}>
                <h3 className={`font-display text-[18px] font-bold leading-snug ${ink}`}>{topic}</h3>
                <p className={`mt-1 text-[14px] leading-6 ${muted}`}>{desc}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {links.map((l) => (
                    <Link
                      key={l.to}
                      to={l.to}
                      aria-label={guideTitle(topic, l)}
                      className={`inline-flex h-11 items-center rounded-full px-4 text-[14px] font-semibold transition ${
                        l.c === myCountry
                          ? "bg-[#047857] text-white hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#052e22]"
                          : "border border-[#111814]/12 text-[#111814]/80 hover:border-[#047857]/45 hover:text-[#047857] dark:border-[#eef1ec]/15 dark:text-[#eef1ec]/80 dark:hover:text-[#34d399]"
                      }`}
                    >
                      {COUNTRY_NAMES[l.c].replace(/^the /, "")}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <MostPopularRow />
          <Link to="/calculators" className={`mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold ${green}`}>
            See all calculators <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </section>

        <p className={`mt-12 max-w-[68ch] text-[12.5px] leading-5 ${muted}`}>
          These tools are for education and use example numbers until you change them. For advice on your own situation,
          speak to a qualified financial adviser.
        </p>
      </div>
    </div>
  );
}
