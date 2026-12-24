import useInView from "@/hooks/useInView";

// A small balance that tips to the heavier side. The block on each pan is as
// tall as its amount, and the tilt follows the real difference, by the same
// rule as the page's 3D scale (finaiw-3d-animation/scripts/verdict_scene.py),
// up to 15 degrees. It starts level and tips once it's on screen.
const MAX_TILT = 15;
const ARM = 74;
const MOVE = "transition-transform duration-[1100ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none";

export default function BalanceScale({ a, b, className = "" }) {
  const [ref, inView] = useInView(0.4);
  const tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, (62 * (b - a)) / (a + b || 1)));
  const now = inView ? tilt : 0;
  const top = Math.max(a, b) || 1;

  const pan = (x, value) => {
    const h = Math.max(3, (value / top) * 26);
    const wins = value === top;
    return (
      <g transform={`translate(${x} 0)`}>
        <g className={MOVE} style={{ transform: `rotate(${-now}deg)` }}>
          <path d="M0 0 L-25 44 M0 0 L25 44" className="stroke-[#c9981f] dark:stroke-[#f2c14e]" strokeWidth="1.3" fill="none" />
          <rect x="-14" y={44 - h} width="28" height={h} rx="3" className={wins ? "fill-[#047857] dark:fill-[#34d399]" : "fill-[#111814]/22 dark:fill-[#eef1ec]/25"} />
          <path d="M-29 44 H29 Q24 54 0 54 Q-24 54 -29 44 Z" className="fill-[#d9a521] dark:fill-[#e9b93a]" />
        </g>
      </g>
    );
  };

  return (
    <svg ref={ref} viewBox="0 0 220 124" aria-hidden="true" className={className}>
      <path d="M78 118 Q110 104 142 118 Z" className="fill-[#12382b] dark:fill-[#2b5c49]" />
      <rect x="108" y="30" width="4" height="80" rx="2" className="fill-[#d9a521] dark:fill-[#e9b93a]" />
      <g transform="translate(110 30)">
        <g className={MOVE} style={{ transform: `rotate(${now}deg)` }}>
          <rect x={-ARM} y="-2.2" width={ARM * 2} height="4.4" rx="2.2" className="fill-[#d9a521] dark:fill-[#e9b93a]" />
          {pan(-ARM, a)}
          {pan(ARM, b)}
        </g>
        <circle r="6.5" className="fill-[#12382b] dark:fill-[#2b5c49]" />
        <circle r="2.8" className="fill-[#f2c14e]" />
      </g>
    </svg>
  );
}
