import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { TONE_COPY } from "./palette";
import { trackEvent } from "@/lib/analytics";
import useTilt from "@/hooks/useTilt";
import PostResultPrompt from "@/components/calculators/PostResultPrompt";

const BAR = { green: "bg-[#34d399]", gold: "bg-[#f2c14e]" };

/**
 * The verdict tools' answer in the redesigned look: a dark panel with the
 * winner, the lead in large figures, and one bar per side on a shared scale.
 *
 * tone       "go" | "caution" | "stop": how decisive the verdict is
 * tag        optional text for the pill, instead of the tone's usual one
 * lead       text before the figure, e.g. "Renting & investing wins by"
 * figure     the formatted lead
 * headline   lead and figure as one sentence, used when the result is saved
 * reasoning  one or two plain sentences on why
 * sides      [{ label, value, color: "green" | "gold", rest?: { label, value }, note? }]
 *            `rest` is drawn as an outline after the bar: money that is there
 *            but isn't yours, such as the loan still owed on a home
 */
export default function VerdictPanel({ tone, lead, figure, headline, reasoning, sides, fmt, tag }) {
  const { ref, style, onPointerMove, onPointerLeave } = useTilt();
  const { pathname } = useLocation();
  const fired = useRef(false);

  // Once per visit, like VerdictResult on the pages still in the older look.
  useEffect(() => {
    if (fired.current || !headline) return;
    fired.current = true;
    trackEvent("verdict_viewed", { verdict_name: pathname.replace(/^\/verdict\//, "").replace(/-/g, "_") || pathname });
  }, [headline, pathname]);

  const scale = Math.max(1, ...sides.map((s) => Math.max(0, s.value) + Math.max(0, s.rest?.value ?? 0)));
  const width = (v) => `${(Math.max(0, v) / scale) * 100}%`;
  const clear = tone === "go";
  const label = tag ?? TONE_COPY[tone] ?? TONE_COPY.caution;

  return (
    <>
      <div
        ref={ref}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        style={style}
        className="rounded-2xl bg-[radial-gradient(420px_240px_at_92%_8%,#1b4a39_0%,#0f201a_58%,#0d1a15_100%)] p-6 shadow-[0_30px_50px_-28px_rgba(0,0,0,0.55)] sm:p-7"
      >
        <span
          className={`inline-flex rounded-full px-3 py-1 text-[12.5px] font-semibold ${clear ? "bg-[#34d399]/15 text-[#34d399]" : "bg-[#f2c14e]/15 text-[#f2c14e]"}`}
        >
          {label}
        </span>
        <div aria-live="polite">
          <p className="font-display mt-4 text-[20px] font-bold leading-snug text-[#eef1ec]">{lead}</p>
          <p className="font-mono-tech mt-1 text-[36px] font-medium leading-none tabular-nums text-[#34d399] sm:text-[50px]">{figure}</p>
        </div>
        <p className="mt-4 max-w-[52ch] text-[14px] leading-6 text-[#eef1ec]/70">{reasoning}</p>

        <div className="mt-6 space-y-4 border-t border-white/10 pt-5">
          {sides.map((side) => (
            <div key={side.label}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[13.5px] font-semibold text-[#eef1ec]">{side.label}</span>
                <span className="font-mono-tech text-[16px] font-semibold tabular-nums text-[#eef1ec]">{fmt(side.value)}</span>
              </div>
              <div className="mt-1.5 flex h-3 gap-0.5" aria-hidden="true">
                <div className={`h-full rounded-full transition-[width] duration-300 ${BAR[side.color]}`} style={{ width: width(side.value) }} />
                {side.rest?.value > 0 && (
                  <div className="h-full rounded-full border border-dashed border-[#eef1ec]/45 transition-[width] duration-300" style={{ width: width(side.rest.value) }} />
                )}
              </div>
              {side.rest?.value > 0 && (
                <p className="mt-1.5 text-[12.5px] text-[#eef1ec]/60">
                  {side.rest.label} <span className="font-mono-tech tabular-nums">{fmt(side.rest.value)}</span>
                </p>
              )}
              {side.note && <p className="mt-1.5 text-[12.5px] text-[#eef1ec]/60">{side.note}</p>}
            </div>
          ))}
        </div>
      </div>
      {headline && <PostResultPrompt label={label} value={headline} route={pathname} />}
    </>
  );
}
