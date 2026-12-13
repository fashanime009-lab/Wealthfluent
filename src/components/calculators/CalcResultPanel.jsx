import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import useTilt from "@/hooks/useTilt";
import { trackEvent } from "@/lib/analytics";
import PostResultPrompt from "./PostResultPrompt";

// The one signature "answer" readout, reused everywhere a calculator has a
// single headline number — same dark instrument panel as the homepage's
// live demo, so the whole site says "here's the number" the same way. The
// panel tilts toward the pointer, like a physical object rather than a
// flat rectangle — see useTilt for why it only ever responds to the cursor.
// `children` (optional) renders inside the panel under the number, for a
// breakdown that belongs with the answer (the SIP page's invested/growth
// split); `size="lg"` is the bigger readout used by the newer page layout.
export default function CalcResultPanel({ label, value, note, children, size }) {
  const { ref, style, onPointerMove, onPointerLeave } = useTilt();
  const { pathname } = useLocation();
  const fired = useRef(false);

  // Fires once per page visit, the first time a result is actually shown
  // (not on every input tweak) — every calculator renders this component
  // for its headline number, so this is the one place that gives
  // calculator_used coverage for all of them without touching 27+ pages
  // individually. tool_name comes from the route itself, which is already
  // unique per calculator.
  useEffect(() => {
    if (fired.current || value == null || value === "") return;
    fired.current = true;
    trackEvent("calculator_used", { tool_name: pathname.replace(/^\//, "").replace(/-/g, "_") || "home" });
  }, [value, pathname]);

  const hasResult = value != null && value !== "" && value !== "—";

  return (
    <>
      <div
        ref={ref}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        style={style}
        className={
          size === "lg"
            ? "rounded-2xl bg-[radial-gradient(420px_240px_at_92%_8%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-6 shadow-[0_30px_50px_-28px_rgba(0,0,0,0.55)] sm:p-7"
            : "rounded-lg bg-[#0e1512] p-6 sm:p-7"
        }
      >
        <p className="text-[13px] text-[#eef1ec]/55">{label}</p>
        <p
          className={`font-mono-tech mt-1 font-medium leading-none tabular-nums text-[#34d399] ${
            size === "lg" ? "mt-2 text-[36px] sm:text-[54px]" : "text-[30px] sm:text-[46px]"
          }`}
        >
          {value}
        </p>
        {note && <p className="mt-3 text-[12.5px] text-[#eef1ec]/50">{note}</p>}
        {children}
      </div>
      {hasResult && <PostResultPrompt label={label} value={value} route={pathname} />}
    </>
  );
}
