import { useEffect, useRef, useSyncExternalStore } from "react";

// A short 3D animation made in Blender (files in public/3d/, sources in the
// design folder). Each one shows real numbers from the page it sits on, so
// it explains something rather than decorating.
//
// - Plays once, when scrolled into view, and stops on its final frame
//   (or, with `loop`, keeps playing: for seamless loops like the nav scale).
// - Safari gets the HEVC .mov and every other browser the VP9 .webm; both
//   have a transparent background. Chosen in code, not with <source> order:
//   Chrome on a Mac can play HEVC but drops its transparency, and newer
//   Safari can play WebM but drops its transparency, so letting the browser
//   pick the first playable file gives a black box in one or the other.
// - Wide screens only: nothing is loaded on phones, which would otherwise
//   download about 1 MB of video for something they'd barely see.
// - With "reduce motion" turned on, only the final frame is shown, as an
//   image.
// - Chosen in the browser, so the prerendered HTML has an empty, correctly
//   sized box and the page doesn't jump when the animation appears.
const WIDE = "(min-width: 1024px)";
const REDUCED = "(prefers-reduced-motion: reduce)";
const EDGE_FADE = "radial-gradient(50% 54% at 50% 50%, #000 66%, transparent 100%)";

// Which version this browser should get: null (nothing: narrow screen or
// prerender), "still", "safari" or "webm". Desktop Safari and every browser
// on iPhone/iPad (all on Safari's engine; iPadOS reports itself as a Mac with
// a touch screen) get the .mov.
function readMode() {
  if (!window.matchMedia(WIDE).matches) return null;
  if (window.matchMedia(REDUCED).matches) return "still";
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return ios || /^((?!chrome|chromium|android).)*safari/i.test(ua) ? "safari" : "webm";
}

function subscribe(onChange) {
  const queries = [WIDE, REDUCED].map((q) => window.matchMedia(q));
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () => queries.forEach((q) => q.removeEventListener("change", onChange));
}

export default function Animated3D({ name, label, className = "", aspect = "1000 / 840", fade = EDGE_FADE, loop = false }) {
  const mode = useSyncExternalStore(subscribe, readMode, () => null);
  const poster = `/3d/${name}-poster.webp`;
  const videoRef = useRef(null);

  // Start only once it's on screen (most of it visible), so an animation
  // further down the page hasn't already finished by the time someone
  // scrolls to it. Plays once; scrolling away and back doesn't replay it.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          v.play().catch(() => {});
          io.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [mode]);

  return (
    <div
      // An empty label means it's decoration (e.g. inside a link that
      // already says where it goes).
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={`hidden lg:block ${className}`}
      // The renders include a soft ground/wall shadow that otherwise ends in
      // a hard rectangle at the frame edge; fade the edges out.
      style={{ aspectRatio: aspect, maskImage: fade, WebkitMaskImage: fade }}
    >
      {mode === "still" && <img src={poster} alt="" className="h-full w-full" />}
      {(mode === "safari" || mode === "webm") && (
        <video
          key={mode}
          ref={videoRef}
          className="h-full w-full"
          muted
          loop={loop}
          playsInline
          preload="auto"
          aria-hidden="true"
          disablePictureInPicture
        >
          {mode === "safari" ? (
            <source src={`/3d/${name}-safari.mov`} type='video/mp4; codecs="hvc1"' />
          ) : (
            <source src={`/3d/${name}.webm`} type="video/webm" />
          )}
        </video>
      )}
    </div>
  );
}
