const POINTS = [
  "Your numbers stay on your device.",
  "Works across currencies and markets.",
  "Every calculator opens directly — no signup.",
];

export default function ProofStrip() {
  return (
    // Hidden below sm: on a phone the hero is already long (the "where do
    // you stand" tool), and trust copy below its buttons is the
    // lowest-value thing to trim.
    <div className="mt-10 hidden flex-wrap gap-x-8 gap-y-2 sm:flex">
      {POINTS.map((point) => (
        <span key={point} className="text-[13px] text-[#111814]/60 dark:text-[#eef1ec]/55">
          {point}
        </span>
      ))}
    </div>
  );
}
