import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Car,
  Compass,
  Gauge,
  HeartPulse,
  Home,
  Landmark,
  PiggyBank,
  Receipt,
  Scale,
  ShieldCheck,
  Target,
  TrendingUp,
  Umbrella,
  Wallet,
} from "lucide-react";
import useTilt from "@/hooks/useTilt";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import { sipFutureValue } from "@/utils/projections";
import { assumptionsFor, defaultFor } from "@/data/calculatorDefaults";
import { CATEGORY_DATA, TOTAL_CALCULATORS } from "@/data/calculators";
import { CATEGORY_COLORS } from "@/data/categoryColors";
import { LESSONS, getTodaysLesson } from "@/data/lessons";
import { LESSON_CATEGORY_COLORS } from "@/data/lessonCategoryColors";
import { BLOG_POSTS } from "@/blog/posts";
import { formatPostDate } from "@/blog/formatDate";
import { plansSummary } from "@/services/plansSummary";
import { dateRange, statusText } from "@/components/trips/tripMath";

// The navbar's dropdown contents, one per top-level item. Loaded on first
// hover (see Navbar.jsx), because it pulls in the lesson and blog data,
// which ordinary page loads shouldn't pay for. Every link is a real page;
// the featured cards use the 3D stills already rendered for those pages.

const CALC_GROUPS = [
  { key: "loan", Icon: Landmark },
  { key: "investment", Icon: TrendingUp },
  { key: "retirement", Icon: Umbrella },
  { key: "wealth", Icon: Wallet },
  { key: "tax", Icon: Receipt, name: "Tax", light: "#475569", bright: "#94a3b8" },
];

const VERDICTS = [
  { to: "/verdict/rent-vs-buy", q: "Should I rent or buy a home?", Icon: Home },
  { to: "/verdict/debt-vs-invest", q: "Pay off debt or invest?", Icon: Scale },
  { to: "/verdict/lease-vs-buy-car", q: "Lease or buy a car?", Icon: Car },
  { to: "/verdict/insurance-need", q: "How much insurance do I need?", Icon: ShieldCheck },
  { to: "/verdict/term-vs-endowment", q: "Term plan or endowment?", Icon: Umbrella },
];

const TOOLS = [
  { to: "/financial-goal-planner", title: "Financial Goal Planner", Icon: Target },
  { to: "/investment-risk-analyzer", title: "Investment Risk Analyzer", Icon: Gauge },
  { to: "/financial-health-checkup", title: "Financial Health Checkup", Icon: HeartPulse },
  { to: "/debt-payoff-planner", title: "Debt Payoff Planner", Icon: PiggyBank },
];
// The two guides for everyone, then one row per topic with a button per
// country, so a new country is one more button rather than one more line.
const GUIDES = [
  { to: "/how-am-i-doing-financially-for-my-age", title: "How am I doing for my age?" },
  { to: "/am-i-in-the-top-1-percent-globally", title: "Am I in the top 1% globally?" },
];
const COUNTRY_NAMES = { US: "the US", UK: "the UK", CA: "Canada", AU: "Australia", IN: "India" };
const COUNTRY_GUIDES = [
  {
    topic: "Net worth by age",
    links: [
      { c: "US", to: "/net-worth-by-age-usa" },
      { c: "UK", to: "/net-worth-by-age-uk" },
      { c: "CA", to: "/net-worth-by-age-canada" },
      { c: "AU", to: "/net-worth-by-age-australia" },
    ],
  },
  {
    topic: "Top 1% income",
    links: [
      { c: "US", to: "/top-1-percent-income-usa" },
      { c: "UK", to: "/top-1-percent-income-uk" },
      { c: "CA", to: "/top-1-percent-income-canada" },
      { c: "AU", to: "/top-1-percent-income-australia" },
      { c: "IN", to: "/am-i-in-the-top-1-percent-india", title: "Am I in the top 1% in India?" },
    ],
  },
];
// The visitor's country, as far as their currency setting says.
const CURRENCY_COUNTRY = { USD: "US", GBP: "UK", CAD: "CA", AUD: "AU", INR: "IN" };
const guideTitle = (topic, l) => l.title || `${topic} in ${COUNTRY_NAMES[l.c]}`;

const heading = "text-[11px] font-bold uppercase tracking-[0.08em] text-[#111814]/45 dark:text-[#eef1ec]/40";
const rowLink =
  "group/row flex items-start gap-3 rounded-xl p-2.5 transition hover:bg-[#111814]/[0.045] focus-visible:bg-[#111814]/[0.045] dark:hover:bg-[#eef1ec]/[0.06] dark:focus-visible:bg-[#eef1ec]/[0.06]";

function IconBadge({ Icon, color }) {
  return (
    <span
      className="grid h-9 w-9 flex-none place-items-center rounded-lg text-white shadow-[0_6px_14px_-8px_rgba(0,0,0,0.5)] transition group-hover/row:scale-110"
      style={{ background: `linear-gradient(135deg, ${color}cc, ${color})` }}
    >
      <Icon size={17} strokeWidth={2.2} aria-hidden="true" />
    </span>
  );
}

// The featured card: a dark panel holding one of the site's 3D renders,
// leaning toward the pointer. The image only loads once the menu opens.
function Featured({ to, img, eyebrow, title, children, onNavigate, glow = "#1b4a39" }) {
  const { ref, style, onPointerMove, onPointerLeave } = useTilt();
  return (
    <Link
      to={to}
      onClick={onNavigate}
      ref={ref}
      style={style}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="group/feat relative flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-2xl p-5"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: `radial-gradient(360px 240px at 70% 20%, ${glow} 0%, #0f201a 60%, #0d1a15 100%)` }}
      />
      {img && (
        <img
          src={img}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute -right-6 -top-6 w-[112%] max-w-none transition duration-500 group-hover/feat:-translate-y-1 group-hover/feat:scale-[1.04]"
          style={{ maskImage: "radial-gradient(55% 55% at 50% 45%, #000 60%, transparent 100%)", WebkitMaskImage: "radial-gradient(55% 55% at 50% 45%, #000 60%, transparent 100%)" }}
        />
      )}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#0d1a15] via-[#0d1a15]/85 to-transparent" />
      <div className="relative">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#34d399]">{eyebrow}</span>
        <p className="font-display mt-1 text-[17px] font-bold leading-snug text-[#eef1ec]">{title}</p>
        {children}
        <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#eef1ec]/85">
          Open <ArrowRight size={13} className="transition group-hover/feat:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

function AllLink({ to, children, onNavigate }) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#111814]/12 px-3.5 py-1.5 text-[12.5px] font-semibold text-[#111814] transition hover:border-[#111814]/35 dark:border-[#eef1ec]/15 dark:text-[#eef1ec] dark:hover:border-[#eef1ec]/40"
    >
      {children} <ArrowRight size={13} />
    </Link>
  );
}

function CalculatorsMenu({ onNavigate }) {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, true);
  const monthly = defaultFor("sip", "monthly", settings.currency);
  const years = defaultFor("sip", "years", settings.currency);
  const rate = assumptionsFor(settings.currency).equityReturn;
  const fv = sipFutureValue(monthly, years, rate);

  return (
    <div className="grid grid-cols-[1fr_270px] gap-6">
      <div>
        <div className="grid grid-cols-3 gap-x-4 gap-y-5">
          {CALC_GROUPS.filter((g) => CATEGORY_DATA[g.key]).map(({ key, Icon, ...extra }) => {
            const tone = CATEGORY_COLORS[key] ?? extra;
            const calcs = CATEGORY_DATA[key].calculators;
            return (
              <div key={key}>
                <div className="flex items-center gap-2 px-2.5">
                  <span className="grid h-6 w-6 place-items-center rounded-md text-white" style={{ background: tone.light }}>
                    <Icon size={13} strokeWidth={2.4} aria-hidden="true" />
                  </span>
                  <p className="text-[12.5px] font-bold text-[#111814] dark:text-[#eef1ec]">{tone.name ?? extra.name}</p>
                  <span className="font-mono-tech text-[11px] text-[#111814]/40 dark:text-[#eef1ec]/35">{calcs.length}</span>
                </div>
                <ul className="mt-1.5">
                  {calcs.slice(0, 4).map((c) => (
                    <li key={c.route}>
                      <Link
                        to={c.route}
                        onClick={onNavigate}
                        className="block rounded-lg px-2.5 py-1.5 text-[13px] text-[#111814]/70 transition hover:bg-[#111814]/[0.045] hover:text-[#111814] dark:text-[#eef1ec]/65 dark:hover:bg-[#eef1ec]/[0.06] dark:hover:text-[#eef1ec]"
                      >
                        {c.title.replace(/ Calculator$/, "")}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <div className="px-2.5">
          <AllLink to="/calculators" onNavigate={onNavigate}>
            All {TOTAL_CALCULATORS} calculators
          </AllLink>
        </div>
      </div>
      <Featured to="/sip-calculator" img="/3d/sip-calculator-poster.webp" eyebrow="Most used" title="SIP Calculator" onNavigate={onNavigate}>
        <p className="mt-1 text-[12.5px] text-[#eef1ec]/65">
          {fmt(monthly)}/mo for {years} yrs at {rate}% →{" "}
          <span className="font-mono-tech font-semibold text-[#34d399]">{fmt(Math.round(fv))}</span>
        </p>
      </Featured>
    </div>
  );
}

function VerdictMenu({ onNavigate }) {
  return (
    <div className="grid grid-cols-[1fr_270px] gap-6">
      <div>
        <p className={`${heading} px-2.5`}>Stuck between two options?</p>
        <ul className="mt-2 grid grid-cols-2 gap-1">
          {VERDICTS.map(({ to, q, Icon }) => (
            <li key={to}>
              <Link to={to} onClick={onNavigate} className={rowLink}>
                <IconBadge Icon={Icon} color="#047857" />
                <span className="pt-1.5 text-[13.5px] font-semibold text-[#111814] dark:text-[#eef1ec]">{q}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="px-2.5">
          <AllLink to="/verdict" onNavigate={onNavigate}>
            How verdicts work
          </AllLink>
        </div>
      </div>
      <Link
        to="/verdict/rent-vs-buy"
        onClick={onNavigate}
        className="group/feat relative flex flex-col justify-end overflow-hidden rounded-2xl bg-[radial-gradient(360px_240px_at_70%_20%,#0d5a40_0%,#052e22_65%)] p-5"
      >
        {/* A balance that tips and settles: the verdict idea, animated */}
        <div aria-hidden="true" className="relative mx-auto mb-6 mt-2 h-[120px] w-[200px]">
          <div className="nav-scale absolute left-1/2 top-6 h-[3px] w-[180px] -translate-x-1/2 rounded-full bg-[#eef1ec]/80">
            <span className="absolute -left-3 top-[3px] h-10 w-[2px] bg-[#eef1ec]/50" />
            <span className="absolute -right-3 top-[3px] h-10 w-[2px] bg-[#eef1ec]/50" />
            <span className="absolute -left-9 top-10 h-3 w-14 rounded-b-full bg-[#34d399]" />
            <span className="absolute -right-9 top-10 h-3 w-14 rounded-b-full bg-[#e9a823]" />
          </div>
          <span className="absolute left-1/2 top-6 h-[86px] w-[3px] -translate-x-1/2 bg-[#eef1ec]/60" />
          <span className="absolute bottom-0 left-1/2 h-2 w-20 -translate-x-1/2 rounded-full bg-[#eef1ec]/40" />
        </div>
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#34d399]">Most asked</span>
        <p className="font-display mt-1 text-[17px] font-bold text-[#eef1ec]">Rent vs Buy</p>
        <p className="mt-1 text-[12.5px] text-[#eef1ec]/65">Both paths simulated month by month, and which one wins.</p>
      </Link>
    </div>
  );
}

function LearnMenu({ onNavigate }) {
  const today = getTodaysLesson();
  const counts = Object.keys(LESSON_CATEGORY_COLORS).map((c) => [c, LESSONS.filter((l) => l.category === c).length]);
  return (
    <div className="grid grid-cols-[1fr_270px] gap-6">
      <div>
        <p className={`${heading} px-2.5`}>Today's lesson</p>
        <Link to={`/learn/${today.slug}`} onClick={onNavigate} className={`${rowLink} mt-1.5`}>
          <IconBadge Icon={BookOpen} color={LESSON_CATEGORY_COLORS[today.category] ?? "#047857"} />
          <span className="min-w-0">
            <span className="block text-[14px] font-bold text-[#111814] dark:text-[#eef1ec]">{today.title}</span>
            <span className="mt-0.5 block truncate text-[12.5px] text-[#111814]/55 dark:text-[#eef1ec]/50">
              {today.category} · {today.readTime}
            </span>
          </span>
        </Link>
        <p className={`${heading} mt-4 px-2.5`}>Topics</p>
        <div className="mt-2 flex flex-wrap gap-1.5 px-2.5">
          {counts.map(([c, n]) => (
            <Link
              key={c}
              to="/learn"
              onClick={onNavigate}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#111814]/10 px-3 py-1 text-[12.5px] text-[#111814]/75 transition hover:border-[#111814]/30 dark:border-[#eef1ec]/12 dark:text-[#eef1ec]/70"
            >
              <span className="h-2 w-2 rounded-full" style={{ background: LESSON_CATEGORY_COLORS[c] }} />
              {c} <span className="font-mono-tech text-[11px] font-semibold">{n}</span>
            </Link>
          ))}
        </div>
        <div className="px-2.5">
          <AllLink to="/learn" onNavigate={onNavigate}>
            All {LESSONS.length} lessons
          </AllLink>
        </div>
      </div>
      <Featured to="/learn" img="/3d/learn-bookshelf-poster.webp" eyebrow="The library" title={`${LESSONS.length} short lessons`} onNavigate={onNavigate}>
        <p className="mt-1 text-[12.5px] text-[#eef1ec]/65">A few minutes each, one featured a day.</p>
      </Featured>
    </div>
  );
}

function BlogMenu({ onNavigate }) {
  const latest = BLOG_POSTS.slice(0, 3);
  return (
    <div className="grid grid-cols-[1fr_270px] gap-6">
      <div>
        <p className={`${heading} px-2.5`}>Latest articles</p>
        <ul className="mt-1.5">
          {latest.map((p) => (
            <li key={p.slug}>
              <Link to={`/blog/${p.slug}`} onClick={onNavigate} className={rowLink}>
                <img
                  src={p.frontmatter.heroImage}
                  alt=""
                  loading="lazy"
                  className="h-12 w-[92px] flex-none rounded-lg object-cover transition group-hover/row:scale-105"
                />
                <span className="min-w-0">
                  <span className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-[#111814] dark:text-[#eef1ec]">
                    {p.frontmatter.h1}
                  </span>
                  <span className="mt-0.5 block text-[12px] text-[#111814]/50 dark:text-[#eef1ec]/45">
                    {p.frontmatter.category} · {formatPostDate(p.frontmatter.datePublished)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="px-2.5">
          <AllLink to="/blog" onNavigate={onNavigate}>
            All {BLOG_POSTS.length} articles
          </AllLink>
        </div>
      </div>
      <Featured
        to="/blog/how-much-to-invest-to-become-a-millionaire"
        img="/3d/blog-popup-poster.webp"
        eyebrow="From the blog"
        title="How much to invest to become a millionaire"
        onNavigate={onNavigate}
      >
        <p className="mt-1 text-[12.5px] text-[#eef1ec]/65">
          At 8% for 40 years, <span className="font-mono-tech font-semibold text-[#f2c14e]">86%</span> of the million is growth.
        </p>
      </Featured>
    </div>
  );
}

function ToolsMenu({ onNavigate }) {
  const { settings } = useSettings();
  const myCountry = CURRENCY_COUNTRY[settings.currency];
  return (
    <div className="grid grid-cols-[1fr_270px] gap-6">
      <div className="grid grid-cols-2 gap-6">
        <div>
          <p className={`${heading} px-2.5`}>Planning tools</p>
          <ul className="mt-1.5">
            {TOOLS.map(({ to, title, Icon }) => (
              <li key={to}>
                <Link to={to} onClick={onNavigate} className={rowLink}>
                  <IconBadge Icon={Icon} color="#7c3aed" />
                  <span className="pt-1.5 text-[13.5px] font-semibold text-[#111814] dark:text-[#eef1ec]">{title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={`${heading} px-2.5`}>Guides</p>
          <ul className="mt-1.5">
            {GUIDES.map(({ to, title }) => (
              <li key={to}>
                <Link to={to} onClick={onNavigate} className={rowLink}>
                  <IconBadge Icon={Compass} color="#0f766e" />
                  <span className="pt-1.5 text-[13.5px] font-semibold text-[#111814] dark:text-[#eef1ec]">{title}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className={`${heading} mt-4 px-2.5`}>By country</p>
          <ul className="mt-2 space-y-3 px-2.5">
            {COUNTRY_GUIDES.map(({ topic, links }) => (
              <li key={topic}>
                <p className="text-[13.5px] font-semibold text-[#111814] dark:text-[#eef1ec]">{topic}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {links.map((l) => {
                    const { c, to } = l;
                    const mine = c === myCountry;
                    return (
                      <Link
                        key={to}
                        to={to}
                        onClick={onNavigate}
                        title={guideTitle(topic, l)}
                        aria-label={guideTitle(topic, l)}
                        className={`rounded-full px-2.5 py-1 font-mono-tech text-[12px] font-semibold transition ${
                          mine
                            ? "bg-[#047857] text-white shadow-[0_6px_14px_-8px_rgba(4,120,87,0.9)] hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#052e22]"
                            : "border border-[#111814]/12 text-[#111814]/75 hover:border-[#0f766e] hover:text-[#0f766e] dark:border-[#eef1ec]/15 dark:text-[#eef1ec]/75 dark:hover:border-[#34d399] dark:hover:text-[#34d399]"
                        }`}
                      >
                        {c}
                      </Link>
                    );
                  })}
                </div>
              </li>
            ))}
          </ul>
          <div className="px-2.5">
            <AllLink to="/tools" onNavigate={onNavigate}>
              All tools
            </AllLink>
          </div>
        </div>
      </div>
      <Featured
        to="/am-i-in-the-top-1-percent-globally"
        img="/3d/home-skyline-poster.webp"
        eyebrow="Where do you stand?"
        title="Am I in the top 1% globally?"
        onNavigate={onNavigate}
        glow="#5a4410"
      >
        <p className="mt-1 text-[12.5px] text-[#eef1ec]/65">The world's adults as 100 columns, and which one is yours.</p>
      </Featured>
    </div>
  );
}

// Goals and Trips: one product, two sides. Live counts come from this
// browser's own saved data (nothing is fetched).
function PlanCard({ to, img, emoji, eyebrow, title, line, cta, newTo, onNavigate, glow }) {
  return (
    <div className="relative flex min-h-[230px] flex-col justify-end overflow-hidden rounded-2xl p-5" style={{ background: `radial-gradient(360px 240px at 75% 15%, ${glow} 0%, #0f201a 62%, #0d1a15 100%)` }}>
      {img ? (
        <img src={img} alt="" aria-hidden="true" loading="lazy" className="absolute right-4 top-4 h-24 w-24 drop-shadow-[0_14px_14px_rgba(0,0,0,0.4)]" />
      ) : (
        <span aria-hidden="true" className="absolute right-5 top-4 text-[72px] leading-none">
          {emoji}
        </span>
      )}
      <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#34d399]">{eyebrow}</span>
      <p className="font-display mt-1 text-[18px] font-bold leading-snug text-[#eef1ec]">{title}</p>
      <p className="mt-1 text-[12.5px] text-[#eef1ec]/65">{line}</p>
      <div className="mt-4 flex gap-2">
        <Link to={to} onClick={onNavigate} className="inline-flex h-9 items-center gap-1 rounded-full bg-[#eef1ec] px-4 text-[12.5px] font-bold text-[#0d1a15] transition hover:bg-white">
          {cta} <ArrowRight size={13} />
        </Link>
        <Link to={newTo} onClick={onNavigate} className="inline-flex h-9 items-center rounded-full px-3.5 text-[12.5px] font-bold text-[#eef1ec] ring-1 ring-[#eef1ec]/25 transition hover:ring-[#eef1ec]/50">
          + New
        </Link>
      </div>
    </div>
  );
}

function GoalsMenu({ onNavigate }) {
  const { settings } = useSettings();
  const s = plansSummary();
  const fmt = (v) => formatCurrency(v, settings.currency, true);
  const goalLine = s.goals
    ? `${s.activeGoals} active${s.reached ? ` · ${s.reached} reached` : ""} · ${fmt(s.saved)} saved`
    : "Name it, set a target and a date, log what you save.";
  const tripLine = s.nextTrip
    ? `${s.nextTrip.emoji} ${s.nextTrip.name} · ${statusText(s.nextTrip)}${s.nextTrip.startDate ? ` · ${dateRange(s.nextTrip)}` : ""}`
    : "Plan the days, log spending, split it with friends, get a PDF.";
  return (
    <div className="grid grid-cols-[1fr_1fr_220px] gap-4">
      <PlanCard to="/goals" newTo="/goals?new=1" img="/3d/nav-icon-target.webp" eyebrow="Goals" title={s.goals ? "Your goals" : "Save for what matters"} line={goalLine} cta={s.goals ? "Open goals" : "Start a goal"} onNavigate={onNavigate} glow="#1b4a39" />
      <PlanCard to="/trips" newTo="/trips?new=1" emoji="🧳" eyebrow="Trips" title={s.trips ? "Your trips" : "Plan it, track it, split it"} line={tripLine} cta={s.trips ? "Open trips" : "Plan a trip"} onNavigate={onNavigate} glow="#5a4410" />
      <div>
        <p className={`${heading} px-2.5`}>Plan the numbers</p>
        <ul className="mt-1.5">
          {[
            { to: "/financial-goal-planner", title: "Financial Goal Planner", Icon: Target, color: "#7c3aed" },
            { to: "/goal-sip", title: "Goal SIP calculator", Icon: TrendingUp, color: "#047857" },
            { to: "/emergency-fund-calculator", title: "Emergency fund calculator", Icon: ShieldCheck, color: "#0f766e" },
          ].map(({ to, title, Icon, color }) => (
            <li key={to}>
              <Link to={to} onClick={onNavigate} className={rowLink}>
                <IconBadge Icon={Icon} color={color} />
                <span className="pt-1.5 text-[13px] font-semibold leading-snug text-[#111814] dark:text-[#eef1ec]">{title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const MENUS = {
  calculators: CalculatorsMenu,
  verdict: VerdictMenu,
  learn: LearnMenu,
  blog: BlogMenu,
  tools: ToolsMenu,
  goals: GoalsMenu,
};

// The desktop panel's content for one top-level item.
export default function MegaMenuContent({ id, onNavigate }) {
  const Menu = MENUS[id];
  return Menu ? <Menu onNavigate={onNavigate} /> : null;
}

// The mobile sheet's sections reuse the same lists, kept short.
export function MobileSection({ id, onNavigate }) {
  const { settings } = useSettings();
  const myCountry = CURRENCY_COUNTRY[settings.currency];
  const item = (to, label, color) => (
    <Link
      key={label}
      to={to}
      onClick={onNavigate}
      className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-[14px] text-[#111814]/80 active:bg-[#111814]/5 dark:text-[#eef1ec]/80"
    >
      {color && <span className="h-2 w-2 flex-none rounded-full" style={{ background: color }} />}
      {label}
    </Link>
  );
  if (id === "calculators")
    return [
      ...CALC_GROUPS.filter((g) => CATEGORY_DATA[g.key]).map(({ key, ...extra }) =>
        item("/calculators", `${(CATEGORY_COLORS[key] ?? extra).name} · ${CATEGORY_DATA[key].calculators.length}`, (CATEGORY_COLORS[key] ?? extra).light),
      ),
      item("/calculators", `All ${TOTAL_CALCULATORS} calculators →`),
    ];
  if (id === "verdict") return [...VERDICTS.map((v) => item(v.to, v.q, "#047857")), item("/verdict", "All verdicts →")];
  if (id === "learn")
    return [item(`/learn/${getTodaysLesson().slug}`, `Today: ${getTodaysLesson().title}`, "#e9a823"), item("/learn", `All ${LESSONS.length} lessons →`)];
  if (id === "blog")
    return [...BLOG_POSTS.slice(0, 3).map((p) => item(`/blog/${p.slug}`, p.frontmatter.h1, "#7c3aed")), item("/blog", "All articles →")];
  if (id === "goals") {
    const s = plansSummary();
    return [
      item("/goals", s.activeGoals ? `My goals · ${s.activeGoals} active` : "My goals", "#047857"),
      item("/trips", s.liveTrips ? `Trips · ${s.liveTrips} planned` : "Trips: plan, track, split", "#d97706"),
      item("/goals?new=1", "+ New goal"),
      item("/trips?new=1", "+ New trip"),
    ];
  }
  if (id === "tools") {
    const mine = COUNTRY_GUIDES.flatMap(({ topic, links }) => links.filter((l) => l.c === myCountry).map((l) => item(l.to, guideTitle(topic, l), "#0f766e")));
    return [...TOOLS.map((t) => item(t.to, t.title, "#7c3aed")), ...GUIDES.map((g) => item(g.to, g.title, "#0f766e")), ...mine, item("/tools", "All tools and guides →")];
  }
  return null;
}

