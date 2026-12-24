import Animated3D from "@/components/ui/Animated3D";
import { ink, muted } from "@/components/plan/styles";
import points from "@/data/aboutPoints.json";
import { CHECK_EXAMPLE, checkLoan } from "@/data/aboutCheck";

const EXAMPLE = checkLoan(CHECK_EXAMPLE);

// The hero's 3D: a calculator opens, with the loan formula written inside its
// lid and the example loan stacked up in the case
// (finaiw-3d-animation/scripts/about_scene.py). Labels are HTML over the
// video, placed from the camera's projection.
export default function OpenCalculator({ fmt }) {
  const parts = [
    { key: "loan", label: "You borrow", value: fmt(CHECK_EXAMPLE.loan) },
    { key: "interest", label: "You pay in interest", value: fmt(EXAMPLE.interest) },
  ];
  return (
    <div className="hidden lg:block">
      <div className="relative -mr-4">
        <Animated3D
          name="about-calculator"
          label={`3D calculator opening to show the loan formula inside its lid. A loan of ${parts[0].value} and its ${parts[1].value} of interest are stacked in the case.`}
          fade="linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent), linear-gradient(transparent, #000 8%, #000 88%, transparent)"
        />
        {parts.map((p) => (
          <div
            key={p.key}
            className="skyline-in absolute -translate-x-1/2 whitespace-nowrap rounded-xl border border-[#111814]/10 bg-[#ffffff]/90 px-3 py-1.5 text-center shadow-[0_12px_24px_-14px_rgba(10,40,30,0.5)] backdrop-blur dark:border-[#eef1ec]/12 dark:bg-[#0f1714]/90"
            style={{ left: `${points[p.key].under[0] * 100}%`, top: `${points[p.key].under[1] * 100}%` }}
          >
            <p className={`text-[12px] font-semibold leading-4 ${muted}`}>{p.label}</p>
            <p className={`font-mono-tech text-[15px] font-semibold leading-5 tabular-nums ${ink}`}>{p.value}</p>
          </div>
        ))}
      </div>
      <p className={`mt-3 text-center text-[13px] leading-5 ${muted}`}>
        A {CHECK_EXAMPLE.years}-year loan at {CHECK_EXAMPLE.rate}%, opened up. EMI is the monthly payment.
      </p>
    </div>
  );
}
