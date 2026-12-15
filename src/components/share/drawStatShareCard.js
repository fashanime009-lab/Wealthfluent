import { wrapText } from "@/utils/shareCard";

// A general 1080x1350 share card: one big stat and a line explaining it,
// in the same look as the net worth percentile card. Used by the Wealth
// Age calculator and the net worth by age checks. Callers pass only the
// result (a ratio, an age, a score), never the amounts the visitor typed.
//
//   eyebrow  small green label at the top, e.g. "WEALTH AGE"
//   big      the headline stat, e.g. "26"
//   bigSub   the green line under it, e.g. "financial age"
//   line     one sentence explaining it
//   source   small honest data/method line
//   cta      the footer line under finaiw.com
export function drawStatShareCard(ctx, { width, height }, { eyebrow, big, bigSub, line, source, cta }) {
  const pad = 72;

  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, "#0e1512");
  bg.addColorStop(1, "#04140f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft glow behind the stat
  const glow = ctx.createRadialGradient(width * 0.75, 420, 20, width * 0.75, 420, 520);
  glow.addColorStop(0, "rgba(52,211,153,0.16)");
  glow.addColorStop(1, "rgba(52,211,153,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.font = "800 46px Archivo, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("FIN", pad, 110);
  const finWidth = ctx.measureText("FIN").width;
  ctx.fillStyle = "#34d399";
  ctx.fillText("AIW", pad + finWidth, 110);

  ctx.font = "700 24px Archivo, sans-serif";
  ctx.fillStyle = "#34d399";
  ctx.fillText(eyebrow.toUpperCase(), pad, 168);

  // Shrink the stat until it fits on one line.
  let size = 150;
  do {
    ctx.font = `800 ${size}px Archivo, sans-serif`;
    size -= 6;
  } while (ctx.measureText(big).width > width - pad * 2 && size > 60);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(big, pad, 470);

  ctx.font = "700 54px Archivo, sans-serif";
  ctx.fillStyle = "#34d399";
  ctx.fillText(bigSub, pad, 545);

  ctx.font = "500 42px Archivo, sans-serif";
  ctx.fillStyle = "rgba(238,241,236,0.82)";
  wrapText(ctx, line, pad, 660, width - pad * 2, 56);

  ctx.font = "500 26px Archivo, sans-serif";
  ctx.fillStyle = "rgba(238,241,236,0.45)";
  wrapText(ctx, source, pad, height - 290, width - pad * 2, 34);

  ctx.strokeStyle = "rgba(238,241,236,0.15)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, height - 190);
  ctx.lineTo(width - pad, height - 190);
  ctx.stroke();

  ctx.font = '600 36px "IBM Plex Mono", monospace';
  ctx.fillStyle = "rgba(238,241,236,0.9)";
  ctx.fillText("finaiw.com", pad, height - 120);

  ctx.font = "400 28px Archivo, sans-serif";
  ctx.fillStyle = "rgba(238,241,236,0.45)";
  ctx.fillText(cta, pad, height - 72);
}
