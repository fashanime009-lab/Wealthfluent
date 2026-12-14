import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { getItem, setItem } from "../../utils/safeStorage";
import { COOKIE_CONSENT_KEY } from "@/lib/consent";
import { updateAnalyticsConsent, updateAdConsent } from "../../lib/analytics";
import { resolveTcfScope } from "../../lib/tcf";
import { isPrerendering } from "../../utils/prerender";

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-7 w-12 flex-shrink-0 rounded-full transition-colors duration-300 ${
        checked ? "bg-[#047857] dark:bg-[#34d399]" : "bg-[#111814]/15 dark:bg-[#eef1ec]/15"
      }`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-[#ffffff] shadow-[0_2px_6px_rgba(0,0,0,0.3)] transition-[left] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          checked ? "left-6" : "left-1"
        }`}
      />
    </button>
  );
}

// Advertising (Google AdSense) and analytics (Google Analytics) are the
// two things on the whole site that actually set a cookie — everything
// else FINAIW remembers about you (financial profile, goals, streak,
// theme, currency) is localStorage: first-party, device-only, never sent
// to us or anyone else, and not something cookie-consent rules apply to.
// Both Google scripts always load (see index.html) so Google's own
// verification crawlers can find them without clicking this banner; what
// this component actually controls is the Consent Mode signals
// (updateAdConsent / updateAnalyticsConsent) that tell those scripts
// whether they're allowed to set a cookie or personalize anything — not
// whether the script is present at all.

// Reads whatever's in localStorage and normalizes it to the current shape.
// Handles three generations of stored value: the original plain
// "accepted"/"declined" string, the first categorized shape
// ({ advertising }), and the current one ({ advertising, analytics }) — an
// old visitor from either earlier era still works instead of the banner
// re-showing needlessly. A record with only `advertising` (pre-analytics)
// carries that same choice over to `analytics`, treating it as the single
// bundled decision it was at the time.
function readStoredConsent() {
  if (typeof window === "undefined") return null;
  const raw = getItem(COOKIE_CONSENT_KEY);
  if (!raw) return null;
  if (raw === "accepted") return { advertising: true, analytics: true };
  if (raw === "declined") return { advertising: false, analytics: false };
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.advertising !== "boolean") return null;
    return {
      advertising: parsed.advertising,
      analytics: typeof parsed.analytics === "boolean" ? parsed.analytics : parsed.advertising,
    };
  } catch {
    return null;
  }
}

export default function CookieConsent() {
  const [consent, setConsent] = useState(() => readStoredConsent());
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [draftAdvertising, setDraftAdvertising] = useState(true);
  const [draftAnalytics, setDraftAnalytics] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (consent) {
      updateAdConsent(consent.advertising === true);
      updateAnalyticsConsent(consent.analytics === true);
      return undefined;
    }
    // Never show in the prerender snapshot: the timer below races the capture,
    // and a dialog frozen into static HTML is dead markup that flashes at
    // every returning visitor. Real visitors never set this flag.
    if (isPrerendering()) return undefined;

    // Google's own "European regulations" consent message (set up in
    // AdSense's Privacy & messaging) targets EEA/UK/Swiss visitors
    // specifically. For those visitors, let Google's message own the
    // decision instead of layering a second banner on top of it — see
    // lib/tcf.js. Everyone else (where it never applies) gets this
    // banner exactly as before.
    let cancelled = false;
    let timer;
    resolveTcfScope().then((tcfApplies) => {
      if (cancelled || tcfApplies) return;
      // Small delay so it doesn't compete with the initial page paint.
      timer = setTimeout(() => setVisible(true), 600);
    });
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = (advertising, analytics) => {
    const value = { advertising, analytics, decidedAt: new Date().toISOString() };
    setItem(COOKIE_CONSENT_KEY, JSON.stringify(value));
    updateAdConsent(advertising);
    updateAnalyticsConsent(analytics);
    // Let the card drop away before it unmounts (the choice is already saved).
    setLeaving(true);
    setTimeout(() => {
      setConsent(value);
      setVisible(false);
      setExpanded(false);
    }, 320);
  };

  if (consent || !visible) return null;

  const card = "rounded-2xl bg-[#f4f7f2] p-4 dark:bg-[#ffffff]/[0.04]";
  const linkCls =
    "font-semibold text-[#047857] underline decoration-[#047857]/30 underline-offset-2 dark:text-[#34d399] dark:decoration-[#34d399]/30";

  return (
    <div
      role="region"
      aria-label="Cookie preferences"
      data-runtime-only="cookie-consent"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex justify-center p-3 sm:justify-start sm:p-5"
    >
      <div
        className={`cookie-card pointer-events-auto relative flex max-h-[88vh] w-full max-w-[440px] flex-col rounded-[28px] bg-[#ffffff] shadow-[0_40px_80px_-24px_rgba(10,40,30,0.55)] ring-1 ring-[#111814]/8 dark:bg-[#111a17] dark:ring-[#eef1ec]/10 ${
          leaving ? "cookie-out" : "cookie-in"
        }`}
      >
        <img
          src="/3d/cookie-3d.webp"
          alt=""
          aria-hidden="true"
          width="240"
          height="240"
          className="cookie-3d pointer-events-none absolute -top-11 left-4 h-[92px] w-[92px] drop-shadow-[0_14px_14px_rgba(60,30,10,0.28)]"
        />
        <div className="overflow-y-auto px-5 pb-5 pt-12 sm:px-6">
          <h2 className="font-display text-[19px] font-extrabold leading-tight tracking-[-0.01em] text-[#111814] dark:text-[#eef1ec]">
            Cookies? Only if you say so.
          </h2>
          <p className="mt-2 text-[13.5px] leading-6 text-[#111814]/65 dark:text-[#eef1ec]/65">
            FINAIW itself doesn't set tracking cookies. Analytics and advertising <em>do</em> use real
            cookies, and it's your call whether to allow them.{" "}
            <Link to="/privacy-policy" className={linkCls}>
              Privacy Policy
            </Link>
          </p>

          {expanded && (
            <div className="cookie-details mt-4 space-y-2.5">
              {/* Necessary — genuinely not a cookie, and can't be turned off
                  without breaking the product, so it's shown as always-on
                  rather than as a fake toggle. */}
              <div className={card}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-[14px] font-bold text-[#111814] dark:text-[#eef1ec]">
                    Local storage (not a cookie)
                  </p>
                  <span className="rounded-full bg-[#047857]/10 px-2.5 py-1 text-[11px] font-bold text-[#047857] dark:bg-[#34d399]/12 dark:text-[#34d399]">
                    Always on
                  </span>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">
                  Your financial profile, goals, learning streak, calculator history, and display
                  preferences (theme, currency — often auto-set from your device's clock and
                  timezone) are saved on this device only, so the app remembers them between visits.
                  Nothing is transmitted to FINAIW's servers or any third party — you can verify or
                  clear it anytime from{" "}
                  <Link to="/settings" className={linkCls}>
                    Settings
                  </Link>
                  . This isn't part of cookie consent rules and can't be meaningfully "declined"
                  without breaking the calculators and dashboard themselves.
                </p>
              </div>

              {/* Analytics — real cookies (Google Analytics), genuinely optional. */}
              <div className={card}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-[14px] font-bold text-[#111814] dark:text-[#eef1ec]">
                    Analytics cookies (Google Analytics)
                  </p>
                  <Toggle
                    checked={draftAnalytics}
                    onChange={() => setDraftAnalytics((v) => !v)}
                    label="Toggle analytics cookies"
                  />
                </div>
                <p className="mt-1.5 text-[12.5px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">
                  If enabled, Google Analytics sets cookies to help us see which calculators and
                  pages people actually use, so we know what to improve or build next. If you turn
                  this off, no analytics cookies are set and every tool on the site still works
                  exactly the same.
                </p>
              </div>

              {/* Advertising — real cookies (Google AdSense), genuinely optional. */}
              <div className={card}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-[14px] font-bold text-[#111814] dark:text-[#eef1ec]">
                    Advertising cookies (Google AdSense)
                  </p>
                  <Toggle
                    checked={draftAdvertising}
                    onChange={() => setDraftAdvertising((v) => !v)}
                    label="Toggle advertising cookies"
                  />
                </div>
                <p className="mt-1.5 text-[12.5px] leading-5 text-[#111814]/60 dark:text-[#eef1ec]/55">
                  If enabled, Google AdSense sets cookies to show ads and measure their performance —
                  this is what keeps every calculator on FINAIW free. If you turn this off, no ad
                  cookies are set and every tool on the site still works exactly the same; you just
                  won't see ads.
                </p>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            {expanded ? (
              <button
                onClick={() => save(draftAdvertising, draftAnalytics)}
                className="h-11 flex-1 rounded-full bg-[#047857] px-5 text-[14px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(4,120,87,0.9)] transition hover:-translate-y-px hover:bg-[#065f46] active:translate-y-0 dark:bg-[#34d399] dark:text-[#0b1210]"
              >
                Save my choices
              </button>
            ) : (
              <>
                <button
                  onClick={() => save(true, true)}
                  className="h-11 flex-[1.3] rounded-full bg-[#047857] px-5 text-[14px] font-bold text-white shadow-[0_10px_20px_-10px_rgba(4,120,87,0.9)] transition hover:-translate-y-px hover:bg-[#065f46] active:translate-y-0 dark:bg-[#34d399] dark:text-[#0b1210]"
                >
                  Accept
                </button>
                <button
                  onClick={() => save(false, false)}
                  className="h-11 flex-1 rounded-full bg-[#111814]/[0.06] px-5 text-[14px] font-bold text-[#111814] transition hover:bg-[#111814]/10 dark:bg-[#eef1ec]/8 dark:text-[#eef1ec] dark:hover:bg-[#eef1ec]/14"
                >
                  Decline
                </button>
              </>
            )}
          </div>
          <button
            onClick={() => {
              setDraftAdvertising(true);
              setDraftAnalytics(true);
              setExpanded((v) => !v);
            }}
            className="mx-auto mt-3 flex items-center gap-1 text-[12.5px] font-semibold text-[#111814]/55 hover:text-[#111814] dark:text-[#eef1ec]/50 dark:hover:text-[#eef1ec]"
          >
            {expanded ? "Hide details" : "See exactly what's stored, and choose"}
            <ChevronDown size={14} className={`transition duration-300 ${expanded ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
