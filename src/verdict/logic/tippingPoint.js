// The value of one input at which a verdict's two sides tie, everything else
// kept as it is, or null if no value in the range does it. `calculate` is
// any verdict formula that returns `gap` (positive when the first side wins).
export function tippingPoint(calculate, inputs, key, low, high) {
  const firstWins = (value) => calculate({ ...inputs, [key]: value }).gap > 0;
  const atHigh = firstWins(high);
  if (firstWins(low) === atHigh) return null;
  let lo = low;
  let hi = high;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (firstWins(mid) === atHigh) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}
