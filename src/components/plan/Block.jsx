import { shade } from "./colors";

const points = (...list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** One 3D block for the live drawings: (x, y) is the middle of its base. */
export default function Block({ x, y, half, height, color, light = 0.36 }) {
  const deep = half / 2;
  return (
    <g>
      <polygon points={points([x - half, y - height], [x, y + deep - height], [x, y + deep], [x - half, y])} fill={color} />
      <polygon points={points([x + half, y - height], [x, y + deep - height], [x, y + deep], [x + half, y])} fill={shade(color, -0.34)} />
      <polygon points={points([x, y - deep - height], [x + half, y - height], [x, y + deep - height], [x - half, y - height])} fill={shade(color, light)} />
    </g>
  );
}
