import points from "@/data/skylinePoints.json";
import Animated3D from "@/components/ui/Animated3D";

// The home page's 3D: the world's adults as 100 columns, poorest on the
// left, one column per percent, heights from the same wealth model the
// tool uses (log scale; the gold column is the top 1%). A "You" pin sits
// on the visitor's own column and moves with the sliders. The pin is HTML
// over the video: skylinePoints.json holds each column top's position in
// the frame, exported from the Blender camera (finaiw-3d-animation/
// scripts/skyline_scene.py), so the two always line up.
//
// Wide screens only, like every Animated3D.
const FADE = "radial-gradient(58% 62% at 50% 50%, #000 74%, transparent 100%)";

export default function WealthSkyline({ percentile }) {
  const p = Math.max(0, Math.min(99.99, percentile ?? 0));
  const col = Math.min(99, Math.floor(p));
  const [x, y] = points.tops[col];
  const shown = p >= 99 ? p.toFixed(1) : Math.round(p);
  const top1 = points.tops[99];

  return (
    <div className="relative hidden lg:block">
      <Animated3D
        name="home-skyline"
        aspect="1200 / 800"
        fade={FADE}
        label="3D chart of the world's adults as 100 columns, poorest on the left, richest 1% in gold on the right."
      />

      {/* Labels at the two ends of the row */}
      <span
        aria-hidden="true"
        className="skyline-in pointer-events-none absolute -translate-x-1/2 translate-y-3 whitespace-nowrap font-mono-tech text-[11px] text-[#111814]/55 dark:text-[#eef1ec]/50"
        style={{ left: `${points.baseLeft[0] * 100}%`, top: `${points.baseLeft[1] * 100}%` }}
      >
        Poorest
      </span>
      <span
        aria-hidden="true"
        className="skyline-in pointer-events-none absolute -translate-x-1/2 -translate-y-[calc(100%+10px)] whitespace-nowrap font-mono-tech text-[11px] font-semibold text-[#9a6a06] dark:text-[#f2c14e]"
        style={{ left: `${top1[0] * 100}%`, top: `${top1[1] * 100}%` }}
      >
        Top 1%
      </span>

      {/* The visitor's own column. Announced by the tool's answer below,
          so hidden from screen readers here. */}
      <div
        aria-hidden="true"
        className="skyline-in pointer-events-none absolute transition-[left,top] duration-500 ease-out"
        style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
      >
        <span className="absolute left-0 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-[#047857] shadow-[0_0_0_4px_rgba(52,211,153,0.35)] dark:border-[#0b1210] dark:bg-[#34d399]" />
        <span className="absolute bottom-[6px] left-0 h-10 w-px -translate-x-1/2 bg-[#111814]/40 dark:bg-[#eef1ec]/40" />
        <span className="absolute bottom-[46px] left-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0e1512] px-3 py-1.5 text-[12.5px] font-semibold text-[#eef1ec] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.5)] dark:bg-[#eef1ec] dark:text-[#0e1512]">
          You · richer than <span className="font-mono-tech tabular-nums">{shown}%</span>
        </span>
      </div>
    </div>
  );
}
