import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUp, Check, Cookie, Share2 } from "lucide-react";
import Logo from "./Logo";
import { SOCIAL_LINKS } from "@/data/social";
import { trackEvent } from "@/lib/analytics";
import { sipFutureValue } from "@/utils/projections";
import { formatCurrency } from "@/utils/currency";
import { useSettings } from "@/context/SettingsContext";
import { assumptionsFor, defaultFor } from "@/data/calculatorDefaults";

const footerColumns = [
  {
    title: "Product",
    links: [
      { label: "Calculators", to: "/calculators" },
      { label: "Verdict", to: "/verdict" },
      { label: "Goals", to: "/goals" },
      { label: "Trips", to: "/trips" },
      { label: "Insights", to: "/insights" },
      { label: "Tools", to: "/tools" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Blog", to: "/blog" },
      { label: "Guides", to: "/learn" },
      { label: "FIRE Planning", to: "/fire-calculator" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", to: "/about" },
      { label: "Contact us", to: "/contact" },
      { label: "Settings", to: "/settings" },
      { label: "Help", to: "/help" },
      { label: "Feedback", to: "/feedback" },
      { label: "Sitemap", to: "/sitemap" },
      { label: "Embed our tools", to: "/embed" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", to: "/privacy-policy" },
      { label: "Data disclaimer", to: "/disclaimer" },
      { label: "Terms of service", to: "/terms-of-service" },
      { label: "Privacy dashboard", to: "/settings#privacy-data" },
    ],
  },
];

// Bars for the newsletter card's little isometric chart: what the SIP
// calculator's own starting amount (₹5,000 a month at 12%, $500 at 8%, ...)
// grows to after 5, 10, 15 and 20 years, computed with the site's own SIP
// formula, so even the decoration is a real calculation.
function growthBars(currency) {
  const monthly = defaultFor("sip", "monthly", currency);
  const rate = assumptionsFor(currency).equityReturn;
  const values = [5, 10, 15, 20].map((y) => ({ y, v: sipFutureValue(monthly, y, rate) }));
  const max = values[values.length - 1].v;
  const short = (v) =>
    currency === "INR" ? `₹${(v / 1e5).toFixed(v < 1e6 ? 1 : 0)}L` : formatCurrency(Number(v.toPrecision(2)), currency, true);
  return {
    caption: `${formatCurrency(monthly, currency)} a month at ${rate}%`,
    bars: values.map(({ y, v }) => ({ label: `${y}y`, value: short(v), px: Math.round(16 + (v / max) * 96) })),
  };
}

// "idle" is the server-rendered state and stays fully visible, so the
// prerendered page and no-JS readers never get a hidden footer. Only if
// the footer starts off-screen is it armed, then revealed when it scrolls in.
function useReveal() {
  const ref = useRef(null);
  const [phase, setPhase] = useState("idle");
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false;
          if (!entry.isIntersecting) setPhase("armed");
          else io.disconnect();
          return;
        }
        if (entry.isIntersecting) {
          setPhase("shown");
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, phase];
}

export default function Footer() {
  const { settings } = useSettings();
  const growth = growthBars(settings.currency);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [revealRef, phase] = useReveal();

  const subscribe = (e) => {
    e.preventDefault();
    if (!email.includes("@") || submitting) return;

    setSubmitting(true);
    fetch(import.meta.env.VITE_NEWSLETTER_ENDPOINT || "/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setSubscribed(true);
          setEmail("");
          trackEvent("newsletter_signup");
        }
      })
      .catch(() => {})
      .finally(() => setSubmitting(false));
  };

  const share = async () => {
    const shareData = {
      title: "FINAIW",
      text: "Free finance calculators, investment tools, lessons and practical guides.",
      url: window.location.origin,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* share cancelled */
    }
  };

  const manageCookies = () => {
    localStorage.removeItem("finaiw-cookie-consent");
    window.location.reload();
  };

  const toTop = () => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  };

  const pill =
    "inline-flex h-9 items-center gap-1.5 rounded-full border border-[#eef1ec]/12 px-3.5 text-[12.5px] font-semibold text-[#eef1ec]/70 transition hover:-translate-y-0.5 hover:border-[#eef1ec]/30 hover:text-[#eef1ec]";

  return (
    <footer
      ref={revealRef}
      data-reveal={phase}
      className="footer-root relative mt-8 overflow-hidden bg-[#0b1411] text-[#eef1ec]"
    >
      {/* soft light behind everything, and a faint grid floor */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-[#047857]/25 blur-[120px]" />
        <div className="footer-grid absolute inset-x-0 bottom-0 h-[55%]" />
      </div>

      <div className="relative mx-auto max-w-[1240px] px-5 pb-14 pt-14 sm:px-8 lg:px-10">
        {/* Newsletter card with a small isometric chart */}
        <div className="fr fr-1 relative overflow-hidden rounded-3xl border border-[#eef1ec]/10 bg-[radial-gradient(600px_300px_at_85%_0%,#0f5c43_0%,#0c2a20_55%,#0b1d17_100%)] p-6 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)] sm:p-9">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#34d399]/12 px-3 py-1 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#34d399]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#34d399]" /> Newsletter
              </span>
              <h2 className="font-display mt-4 text-[clamp(24px,3.2vw,34px)] font-bold leading-[1.1] tracking-[-0.02em]">
                Sharper money decisions, <span className="text-[#34d399]">in your inbox.</span>
              </h2>
              <p className="mt-3 text-[14px] leading-6 text-[#eef1ec]/60">
                New guides, articles and calculators when we publish them. No spam, unsubscribe any time.
              </p>
              <form
                onSubmit={subscribe}
                className="mt-6 flex w-full max-w-md items-center gap-1.5 rounded-2xl border border-[#eef1ec]/15 bg-[#eef1ec]/[0.05] p-1.5 transition focus-within:border-[#34d399]/60 focus-within:bg-[#eef1ec]/[0.08]"
              >
                <label htmlFor="footer-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-w-0 flex-1 bg-transparent px-3 text-[14px] font-medium text-[#eef1ec] outline-none placeholder:text-[#eef1ec]/35"
                />
                <button
                  type="submit"
                  disabled={submitting || subscribed}
                  className="nav-shine relative inline-flex h-11 flex-shrink-0 items-center gap-1.5 overflow-hidden rounded-xl bg-[#34d399] px-4 text-[13.5px] font-bold text-[#06291d] transition hover:bg-[#6ee7b7] disabled:opacity-80"
                >
                  {subscribed ? (
                    <>
                      <Check size={15} strokeWidth={3} /> Subscribed
                    </>
                  ) : (
                    <>
                      {submitting ? "Sending…" : "Subscribe"} <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="hidden sm:block" aria-hidden="true">
              <div className="iso-chart relative mx-auto h-[170px] w-[300px]">
                <div className="iso-floor absolute bottom-[34px] left-1/2 h-[70px] w-[270px] -translate-x-1/2" />
                <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-end gap-5">
                  {growth.bars.map((b, i) => (
                    <div key={b.label} className="flex flex-col items-center gap-2">
                      <div className="iso-bar" style={{ "--h": `${b.px}px`, "--d": `${0.15 + i * 0.12}s` }}>
                        <span className="iso-top" />
                        <span className="iso-front" />
                        <span className="iso-side" />
                      </div>
                      <span className="text-center font-mono-tech text-[10.5px] leading-tight text-[#eef1ec]/45">
                        <span className="block font-semibold text-[#eef1ec]/80">{b.value}</span>
                        {b.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-1 text-center text-[11.5px] text-[#eef1ec]/45">{growth.caption}</p>
            </div>
          </div>
        </div>

        {/* Brand + link columns */}
        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div className="fr fr-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <Logo size="lg" onDark taglineVisibility="always" />
            </Link>
            <p className="mt-5 max-w-sm text-[14px] leading-6 text-[#eef1ec]/55">
              Calculators, verdicts, goal tracking and learning — free, and built to help you decide with clarity.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`FINAIW on ${s.name}`}
                  className="social-tile grid h-11 w-11 place-items-center rounded-xl border border-[#eef1ec]/10 bg-[#eef1ec]/[0.04] text-[#34d399]"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={share} className={pill}>
                {copied ? <Check size={14} /> : <Share2 size={14} />} {copied ? "Link copied" : "Share FINAIW"}
              </button>
              <button type="button" onClick={manageCookies} className={pill}>
                <Cookie size={14} /> Cookie preferences
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {footerColumns.map((column, ci) => (
              <div key={column.title} className={`fr fr-${ci + 3}`}>
                <h3 className="text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#34d399]/80">{column.title}</h3>
                <ul className="mt-4 space-y-1">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="group/fl -ml-2 inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[14px] font-medium text-[#eef1ec]/70 transition hover:bg-[#eef1ec]/[0.05] hover:text-[#eef1ec]"
                      >
                        <span className="h-1 w-0 rounded-full bg-[#34d399] transition-all duration-300 group-hover/fl:mr-1 group-hover/fl:w-2" />
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative border-t border-[#eef1ec]/10 bg-[#0b1411]/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1240px] flex-col items-center justify-between gap-3 px-5 py-5 text-[12.5px] font-medium text-[#eef1ec]/50 sm:flex-row sm:px-8 lg:px-10">
          <p>© {new Date().getFullYear()} FINAIW. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" /> Your numbers stay on your device — 100% free, no signup.
          </p>
          <button
            type="button"
            onClick={toTop}
            className="group/top inline-flex items-center gap-1.5 rounded-full border border-[#eef1ec]/12 px-3 py-1.5 font-semibold text-[#eef1ec]/70 transition hover:border-[#34d399]/50 hover:text-[#eef1ec]"
          >
            Back to top <ArrowUp size={14} className="transition group-hover/top:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
