import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Seo, { SITE_URL } from "@/components/seo/Seo";
import { breadcrumbSchema, organizationSchema } from "@/components/seo/schema";
import CheckASum from "@/components/about/CheckASum";
import OpenCalculator from "@/components/about/OpenCalculator";
import { card, green, ink, muted } from "@/components/plan/styles";
import { useSettings } from "@/context/SettingsContext";
import { CORRECTIONS, SOURCES } from "@/data/aboutFacts";
import { TOTAL_CALCULATORS } from "@/data/calculators";
import { formatCurrency } from "@/utils/currency";
import { exampleAmount } from "@/utils/exampleAmounts";

const TEAM = [
  {
    name: "Nishit B",
    role: "Co-founder",
    background: "MBA in Finance. Financial Crime Risk Analyst at an MNC.",
    checks: "The financial content, the formulas and the calculator logic. Also helps write and edit the lessons. FINAIW was Nishit's idea.",
  },
  {
    name: "Harsh S",
    role: "Co-founder",
    background: "B.E. in Information Technology.",
    checks: "That the tools work and calculate correctly. Harsh builds and maintains them, and goes through the site every day.",
  },
  {
    name: "Shilp G",
    role: "Business consultant",
    background: "MBA in Finance and M.Com. ESG Data Analyst at an MNC.",
    checks: "The formulas and figures, a second time. Shilp also follows how the site is doing and helps with marketing and feedback.",
  },
];

const PROMISES = [
  {
    q: "How does FINAIW make money?",
    a: "Only through adverts served by Google. They don't change what we write or how a calculator works.",
  },
  {
    q: "Does anyone pay to be recommended?",
    a: "No. We don't sell financial products, take commissions or run affiliate links, and no company can pay to appear in a tool or a lesson.",
  },
  {
    q: "What happens to the numbers I type in?",
    a: "They stay in your browser. Calculators and planners never send them to us. You can erase them in Settings.",
    link: { to: "/privacy-policy", label: "Read the privacy policy" },
  },
  {
    q: "Does AI work out my results?",
    a: "No. Results come from formulas and published data, so the same numbers always give the same answer.",
  },
  {
    q: "Is this financial advice?",
    a: "No. FINAIW is for learning and planning. We don't know your full situation, so for a big decision, speak to a qualified adviser.",
    link: { to: "/disclaimer", label: "Read the disclaimer" },
  },
];

const link = `font-semibold underline decoration-current/30 underline-offset-4 ${green}`;

function Section({ id, title, accent, intro, children }) {
  return (
    <section id={id} className="mt-16 scroll-mt-28 sm:mt-20">
      <h2 className={`font-display text-[clamp(26px,3.4vw,36px)] font-extrabold tracking-[-0.025em] ${ink}`}>
        {title} <span className={green}>{accent}</span>
      </h2>
      {intro && <p className={`mt-2 max-w-[62ch] text-[15px] leading-7 ${muted}`}>{intro}</p>}
      {children}
    </section>
  );
}

export default function AboutPage() {
  const { settings } = useSettings();
  const scale = (v) => exampleAmount(v, settings.currency);
  const fmt = (v) => formatCurrency(v, settings.currency);
  // Yen has no smaller unit to show.
  const exact = (v) => formatCurrency(v, settings.currency, false, settings.currency === "JPY" ? 0 : 2);

  return (
    <div className="relative overflow-hidden bg-[#eef1ec] dark:bg-[#0b1210]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 h-[620px] w-[820px] rounded-full bg-[radial-gradient(closest-side,rgba(233,168,35,0.16),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.10),transparent)]"
      />
      <Seo
        title="About FINAIW: Who We Are and How to Check Us"
        description="FINAIW is a free money site run by three people in Mumbai. See who checks the numbers, where our data comes from, what we got wrong and how we're paid."
        path="/about"
        keywords="about FINAIW, who runs FINAIW, FINAIW team, financial calculators, how FINAIW makes money"
        jsonLd={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About FINAIW", path: "/about" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "About FINAIW",
            url: `${SITE_URL}/about`,
            mainEntity: {
              ...organizationSchema,
              founder: TEAM.filter((p) => p.role === "Co-founder").map((p) => ({ "@type": "Person", name: p.name })),
              address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressCountry: "IN" },
            },
          },
        ]}
      />

      <section className="relative mx-auto grid max-w-[1240px] items-center gap-8 px-5 pt-14 sm:px-8 lg:grid-cols-[1fr_560px] lg:px-10 lg:pt-8">
        <div>
          <span className={`inline-flex items-center rounded-full bg-[#047857]/10 px-3.5 py-1.5 text-[13px] font-semibold dark:bg-[#34d399]/12 ${green}`}>
            About FINAIW
          </span>
          <h1 className={`font-display mt-5 text-[clamp(42px,6vw,72px)] font-extrabold leading-[1] tracking-[-0.035em] ${ink}`}>
            Don&apos;t trust us. <span className={`block ${green}`}>Check us.</span>
          </h1>
          <p className="mt-5 max-w-[50ch] text-[16px] leading-7 text-[#111814]/65 dark:text-[#eef1ec]/65">
            FINAIW is a free money site run by three people in Mumbai: {TOTAL_CALCULATORS} calculators, plus tools and
            short lessons. Any site can ask you to trust it. We&apos;d rather show you the working.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#check-a-sum"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#047857] px-6 text-[15px] font-bold text-white transition hover:bg-[#065f46] dark:bg-[#34d399] dark:text-[#052e22] dark:hover:bg-[#6ee7b7]"
            >
              Check a sum <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a
              href="#who"
              className={`inline-flex h-12 items-center rounded-full border border-[#111814]/15 bg-[#ffffff] px-6 text-[15px] font-bold transition hover:border-[#047857] dark:border-[#eef1ec]/15 dark:bg-[#111a16] dark:hover:border-[#34d399] ${ink}`}
            >
              Meet the three of us
            </a>
          </div>
        </div>
        <OpenCalculator fmt={(v) => fmt(scale(v))} />
      </section>

      <div className="relative mx-auto max-w-[1240px] px-5 pb-20 sm:px-8 lg:px-10">
        <Section
          id="check-a-sum"
          title="Check a sum"
          accent="three ways."
          intro="Take a loan, one of the sums people most need to be right. Change the numbers and see if every way gives the same payment."
        >
          <CheckASum key={settings.currency} scale={scale} fmt={fmt} exact={exact} />
        </Section>

        <Section id="who" title="Who does" accent="the checking." intro="Three of us, based in Mumbai, India. Each of us looks for something different.">
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {TEAM.map((p) => (
              <div key={p.name} className={`p-6 ${card}`}>
                <p className={`font-display text-[24px] font-extrabold tracking-[-0.02em] ${ink}`}>{p.name}</p>
                <p className={`text-[14px] font-semibold ${green}`}>{p.role}</p>
                <p className={`mt-3 text-[14px] leading-6 md:min-h-12 ${muted}`}>{p.background}</p>
                <p className={`mt-4 border-t border-[#111814]/10 pt-4 text-[13px] font-semibold dark:border-[#eef1ec]/10 ${ink}`}>Checks</p>
                <p className={`mt-1 text-[14px] leading-6 ${muted}`}>{p.checks}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 max-w-[68ch] space-y-4 text-[15px] leading-7 text-[#111814]/70 dark:text-[#eef1ec]/70">
            <p>
              FINAIW began with people we know. Friends, family and colleagues were struggling with loans, investments
              and retirement. They weren&apos;t the problem. The words were confusing and the fees were hidden.
            </p>
            <p>So we made a place where the maths is in the open, the words are plain and nothing is for sale.</p>
          </div>
        </Section>

        <Section
          id="sources"
          title="Where the figures"
          accent="come from."
          intro="When a page compares you with other people, or with the past, the figures come from someone who measured them. These are some of the main ones."
        >
          <ul className={`mt-6 divide-y divide-[#111814]/8 px-5 dark:divide-[#eef1ec]/8 sm:px-7 ${card}`}>
            {SOURCES.map((s) => (
              <li key={s.name} className="grid gap-x-6 gap-y-1 py-4 md:grid-cols-[1fr_260px] md:items-center">
                <div>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 text-[15px] font-semibold hover:underline ${ink}`}>
                    {s.name} <ArrowUpRight size={14} aria-hidden="true" className={green} />
                  </a>
                  <p className={`text-[13.5px] leading-6 ${muted}`}>{s.what}</p>
                </div>
                <p className={`text-[13.5px] leading-6 ${muted}`}>
                  Used in{" "}
                  <Link to={s.used.to} className={link}>
                    {s.used.label}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
          <p className={`mt-4 max-w-[68ch] text-[14px] leading-6 ${muted}`}>
            Returns, inflation and interest rates are different: nobody knows next year&apos;s. We start you with an
            assumption, and you can change it.
          </p>
        </Section>

        <Section
          id="corrections"
          title="What we"
          accent="got wrong."
          intro="We recheck our own tools, and sometimes we find a mistake. These recent fixes changed the answers people were given."
        >
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {CORRECTIONS.map((c) => (
              <article key={c.page.to} className={`p-6 ${card}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className={`font-display text-[18px] font-bold tracking-[-0.01em] ${ink}`}>
                    <Link to={c.page.to} className="hover:underline">
                      {c.page.label}
                    </Link>
                  </h3>
                  <p className={`text-[13px] ${muted}`}>{c.date}</p>
                </div>
                <p className={`mt-3 text-[14px] leading-6 ${muted}`}>
                  <strong className={`font-semibold ${ink}`}>Wrong:</strong> {c.wrong}
                </p>
                <p className={`mt-2 text-[14px] leading-6 ${muted}`}>
                  <strong className={`font-semibold ${green}`}>Now:</strong> {c.fixed}
                </p>
              </article>
            ))}
          </div>
          <p className={`mt-4 text-[14.5px] leading-6 ${muted}`}>
            Found another one?{" "}
            <Link to="/contact" className={link}>
              Tell us
            </Link>{" "}
            and we&apos;ll look into it.
          </p>
        </Section>

        <Section id="money" title="Fair questions" accent="to ask us.">
          <dl className={`mt-6 divide-y divide-[#111814]/8 px-5 dark:divide-[#eef1ec]/8 sm:px-7 ${card}`}>
            {PROMISES.map((p) => (
              <div key={p.q} className="grid gap-x-8 gap-y-1.5 py-5 md:grid-cols-[300px_1fr]">
                <dt className={`text-[15px] font-semibold leading-6 ${ink}`}>{p.q}</dt>
                <dd className={`max-w-[62ch] text-[14.5px] leading-6 ${muted}`}>
                  {p.a}
                  {p.link && (
                    <>
                      {" "}
                      <Link to={p.link.to} className={link}>
                        {p.link.label}
                      </Link>
                    </>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <section className="mt-16 flex flex-col items-start justify-between gap-5 rounded-3xl bg-[linear-gradient(135deg,#0f3326,#0a1f17)] p-7 sm:flex-row sm:items-center sm:p-10">
          <h2 className="font-display max-w-[20ch] text-[clamp(24px,3vw,32px)] font-extrabold leading-tight tracking-[-0.02em] text-[#ffffff]">
            Now check your own numbers.
          </h2>
          <Link
            to="/calculators"
            className="inline-flex h-12 flex-none items-center gap-2 rounded-full bg-[#34d399] px-6 text-[15px] font-bold text-[#052e22] transition hover:bg-[#6ee7b7]"
          >
            See all calculators <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
        <p className={`mt-6 text-[13px] ${muted}`}>Last updated: 25 December 2026.</p>
      </div>
    </div>
  );
}
