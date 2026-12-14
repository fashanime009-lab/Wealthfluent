import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageview } from "../lib/analytics";

export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  // Fires a Google Analytics pageview on every client-side route change.
  // Separate effect from the scroll logic below (different dependency —
  // this shouldn't re-fire on a same-page hash change, only on an actual
  // new route). No-ops safely if analytics was never enabled/loaded.
  //
  // trackPageview reads document.title at call time, but react-helmet-async
  // commits a new <title> asynchronously (a microtask), not synchronously
  // during React's own commit phase. Calling trackPageview in the same tick
  // as this effect risked reading the PREVIOUS route's title (or, on first
  // load, index.html's static fallback title) instead of the new page's —
  // which is exactly why GA4 recorded more than one title value for the
  // same page. A macrotask (setTimeout 0) always runs after any pending
  // microtask, so by the time this fires, Helmet has already updated
  // document.title for the new route.
  //
  // On a fresh visit that isn't always enough: the page's <title> can still
  // be empty a tick later (the page is still hydrating or its code is still
  // loading), and GA4 then files the landing page under "(not set)". So if
  // the title is empty, check again every 50ms, for up to 2 seconds, and
  // send as soon as it's there (or send anyway at the limit, so the view is
  // never lost).
  useEffect(() => {
    let timeout;
    let waited = 0;
    const send = () => {
      if (!document.title && waited < 2000) {
        waited += 50;
        timeout = setTimeout(send, 50);
        return;
      }
      trackPageview(pathname + search);
    };
    timeout = setTimeout(send, 0);
    return () => clearTimeout(timeout);
  }, [pathname, search]);

  useEffect(() => {
    if (hash) {
      // Try immediately; if the target page is still lazy-loading (its DOM
      // node doesn't exist yet), retry once after a short delay instead of
      // falling through to the default scroll-to-top behavior below.
      const scrollToHash = () => {
        // hash comes straight from the URL — a hand-typed link, an old
        // bookmark, or (as happened once already) a generated id with a
        // character that's valid in an HTML id but not in an unescaped
        // CSS selector. querySelector throws a SyntaxError on those, and
        // since this runs inside an effect, an uncaught throw here isn't
        // just a failed scroll — it crashes the whole React tree to a
        // blank page. Never let a malformed hash do that; just skip the
        // scroll.
        let el;
        try {
          el = document.querySelector(hash);
        } catch {
          return true;
        }
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          return true;
        }
        return false;
      };

      if (!scrollToHash()) {
        const timeout = setTimeout(scrollToHash, 150);
        return () => clearTimeout(timeout);
      }
      return;
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, [pathname, hash]);

  return null;
}