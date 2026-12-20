import { lazy, Suspense, useEffect, useState } from "react";
import { X } from "lucide-react";

// The guide panel only exists once opened, so it loads then (warmed on hover/focus).
const loadSiteGuide = () => import("./SiteGuide");
const SiteGuide = lazy(loadSiteGuide);
import { getItem, setItem } from "@/utils/safeStorage";
import { COOKIE_CONSENT_KEY } from "@/lib/consent";
import { isPrerendering } from "@/utils/prerender";

const HINT_SEEN_KEY = "finaiw-guide-hint-seen";
// Landing pages where visitors arrive to use one tool (e.g. from an ad):
// the timed "New here?" hint would sit on top of that tool on a phone.
// The guide button itself still shows.
const NO_HINT_PATHS = ["/how-am-i-doing-financially-for-my-age"];

export default function SiteGuideLauncher() {
  const [open, setOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  // The cookie banner (see CookieConsent.jsx) is a card in the bottom-left
  // corner until a choice is made; on a phone it spans the whole width, so
  // there this button steps out of the way until the banner is gone.
  const [cookieBannerVisible, setCookieBannerVisible] = useState(
    () => typeof window !== "undefined" && !getItem(COOKIE_CONSENT_KEY)
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    if (getItem(HINT_SEEN_KEY)) return undefined;
    // Same reason as the cookie banner: a timed hint must not race the snapshot.
    if (isPrerendering()) return undefined;
    if (NO_HINT_PATHS.includes(window.location.pathname.replace(/\/+$/, ""))) return undefined;
    const t = setTimeout(() => setShowHint(true), 2200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!cookieBannerVisible) return undefined;
    // The banner resolves itself (Accept/Decline) purely via localStorage
    // with no custom event, so poll briefly rather than over-engineer a
    // cross-component event bus for a one-time UI adjustment.
    const interval = setInterval(() => {
      if (getItem(COOKIE_CONSENT_KEY)) {
        setCookieBannerVisible(false);
      }
    }, 400);
    return () => clearInterval(interval);
  }, [cookieBannerVisible]);

  // On a phone the button sits on top of whatever is in the bottom-right
  // corner (calculator results, table cells). Slide it out of the way while
  // the reader scrolls down, and bring it back as soon as they scroll up or
  // are near the top of the page.
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    let lastY = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        if (y < 300 || y < lastY - 6) setTucked(false);
        else if (y > lastY + 6) setTucked(true);
        lastY = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  // The first-visit hint hides with the button and comes back with it.
  const hidden = tucked && !open;

  const dismissHint = () => {
    setShowHint(false);
    setItem(HINT_SEEN_KEY, "1");
  };

  const toggleGuide = () => {
    setOpen((v) => !v);
    if (showHint) dismissHint();
  };

  return (
    <div
      role="region"
      aria-label="Site guide"
      className={`fixed right-5 z-[110] transition-[bottom,transform,opacity] duration-300 motion-reduce:transition-none bottom-5 ${cookieBannerVisible ? "max-sm:pointer-events-none max-sm:translate-y-24 max-sm:opacity-0" : ""} ${hidden ? "pointer-events-none translate-y-24 opacity-0" : ""}`}
    >
      {open && (
        <div className="mb-3 w-[92vw] max-w-[380px]">
          <Suspense fallback={null}>
            <SiteGuide onNavigate={() => setOpen(false)} onClose={() => setOpen(false)} />
          </Suspense>
        </div>
      )}

      {!open && showHint && (
        <div
          data-runtime-only="site-guide-hint"
          className="guide-hint absolute bottom-full right-0 mb-4 w-[236px] rounded-2xl bg-[#0e1512] p-3.5 pr-8 shadow-[0_20px_40px_-16px_rgba(0,0,0,0.6)] ring-1 ring-[#eef1ec]/10"
        >
          <button
            onClick={dismissHint}
            aria-label="Dismiss"
            className="absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full text-[#eef1ec]/50 hover:bg-[#eef1ec]/10 hover:text-[#eef1ec]"
          >
            <X size={13} />
          </button>
          <p className="text-[13px] font-bold text-[#eef1ec]">New here? 👋</p>
          <p className="mt-0.5 text-[12.5px] leading-5 text-[#eef1ec]/75">
            Tap for a 30-second guide to what's on this site.
          </p>
          {/* the bubble's tail, pointing at the button */}
          <span aria-hidden="true" className="absolute -bottom-1.5 right-6 h-3 w-3 rotate-45 bg-[#0e1512]" />
        </div>
      )}

      <button
        type="button"
        onClick={toggleGuide}
        onPointerEnter={loadSiteGuide}
        onFocus={() => {
          loadSiteGuide();
          setTucked(false);
        }}
        aria-label={open ? "Close site guide" : "Open site guide"}
        className={`guide-btn group relative grid place-items-center rounded-full bg-gradient-to-b from-[#0d6b4c] to-[#04452f] text-white shadow-[0_14px_28px_-10px_rgba(4,70,47,0.8),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-[#ffffff]/10 transition hover:-translate-y-0.5 dark:from-[#1a7a58] dark:to-[#0b3d2c] ${
          showHint && !open ? "guide-pulse" : ""
        }`}
        style={{ height: 56, width: 56 }}
      >
        <img
          src="/3d/nav-icon-compass.webp"
          alt=""
          aria-hidden="true"
          width="40"
          height="40"
          className={`h-10 w-10 drop-shadow-[0_4px_4px_rgba(0,0,0,0.35)] transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-rotate-[20deg] group-hover:scale-110 ${
            open ? "rotate-180 scale-50 opacity-0" : ""
          }`}
        />
        <X
          size={22}
          aria-hidden="true"
          className={`absolute transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`}
        />
      </button>
    </div>
  );
}
