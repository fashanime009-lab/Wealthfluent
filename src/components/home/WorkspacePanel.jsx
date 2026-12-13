import { Link } from "react-router-dom";
import VerdictScale from "@/components/verdict/VerdictScale";
import { useSettings } from "@/context/SettingsContext";
import { formatCurrency } from "@/utils/currency";
import useInView from "@/hooks/useInView";
import SectionHead from "./SectionHead";

const SNAPSHOTS = [
  {
    slug: "rent-vs-buy",
    category: "Housing",
    tone: "go",
    a: { label: "Buying", value: 310000 },
    b: { label: "Renting & investing", value: 350000 },
  },
  {
    slug: "debt-vs-invest",
    category: "Debt",
    tone: "go",
    a: { label: "Debt-first", value: 54000 },
    b: { label: "Invest-first", value: 41000 },
  },
  {
    slug: "lease-vs-buy-car",
    category: "Vehicles",
    tone: "caution",
    a: { label: "Buying", value: 19500 },
    b: { label: "Leasing & investing", value: 21000 },
  },
];

export default function WorkspacePanel() {
  const { settings } = useSettings();
  const fmt = (v) => formatCurrency(v, settings.currency, settings.compactNumbers);
  const [ref, inView] = useInView(0.3);

  return (
    // Full-bleed — deliberately breaks out of the page's neutral field
    // into its own colored room, the second "alive" moment on the page
    // after the Hero. Emerald gets a whole surface to own here, not just
    // a rare accent on text.
    <section ref={ref} className="relative overflow-hidden bg-[#052e22] py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(760px_420px_at_85%_0%,#0d5a40_0%,transparent_100%)]"
      />
      <div className="relative mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:gap-14">
          <div>
            <SectionHead
              onDark
              eyebrow="Verdicts"
              title="You don't need a calculator. You need a verdict."
              text="Rent or buy. Pay off debt or invest. We run the real simulation, month by month, and tell you which side wins."
            />
            <Link
              to="/verdict"
              className="mt-7 inline-flex h-12 items-center rounded-xl bg-[#34d399] px-6 text-[14px] font-semibold text-[#052e22] transition hover:bg-[#6ee7b7]"
            >
              Get your verdict
            </Link>
          </div>

          <div className="grid gap-3">
            {SNAPSHOTS.map((s, i) => (
              <Link
                key={s.slug}
                to={`/verdict/${s.slug}`}
                className={`room-fill-in ${inView ? "is-in-view" : ""} grid gap-4 rounded-2xl border border-[#eef1ec]/10 bg-[#ffffff]/[0.04] p-5 transition hover:border-[#34d399]/40 hover:bg-[#ffffff]/[0.06] sm:grid-cols-[0.8fr_1.5fr] sm:items-center sm:gap-8 sm:p-6`}
                style={{ transitionDelay: inView ? `${i * 110}ms` : "0ms" }}
              >
                <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#34d399]">
                  {s.category}
                  <span aria-hidden="true" className="text-[#eef1ec]/40">→</span>
                </span>
                <VerdictScale a={s.a} b={s.b} fmt={fmt} tone={s.tone} onDark />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
