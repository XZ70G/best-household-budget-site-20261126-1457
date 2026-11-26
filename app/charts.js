// Hearth & Ledger — charts, drawn with plain canvas and no libraries.
//
// Two chart types, both scaled for sharp rendering on retina screens:
// a doughnut for spending by category, and bars for monthly totals.

function setupCanvas(canvas, width, height) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  return ctx;
}

export function drawDonut(canvas, slices) {
  const width = 240;
  const height = 240;
  const ctx = setupCanvas(canvas, width, height);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = 108;
  const inner = 66;
  if (total <= 0) {
    ctx.fillStyle = "#e4ddd0";
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.arc(cx, cy, inner, 0, Math.PI * 2, true);
    ctx.fill("evenodd");
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    if (slice.value <= 0) continue;
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.fillStyle = slice.colour;
    ctx.beginPath();
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.arc(cx, cy, inner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fill();
    angle += sweep;
  }
  ctx.fillStyle = "#22302a";
  ctx.font = "700 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("$" + Math.round(total).toLocaleString("en-AU"), cx, cy - 10);
  ctx.fillStyle = "#6b756f";
  ctx.font = "13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.fillText("spent in Nov", cx, cy + 14);
}

export function drawBars(canvas, bars) {
  const width = 560;
  const height = 260;
  const ctx = setupCanvas(canvas, width, height);
  const max = Math.max(...bars.map((b) => b.value), 1);
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 16;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const slot = plotW / bars.length;
  const barW = Math.min(64, slot * 0.58);

  ctx.strokeStyle = "#e4ddd0";
  ctx.fillStyle = "#6b756f";
  ctx.font = "12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 4; i++) {
    const value = (max / 4) * i;
    const y = padTop + plotH - (plotH * value) / max;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 16, y);
    ctx.stroke();
    ctx.fillText("$" + Math.round(value).toLocaleString("en-AU"), padLeft - 8, y);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  bars.forEach((bar, i) => {
    const h = (plotH * bar.value) / max;
    const x = padLeft + slot * i + (slot - barW) / 2;
    const y = padTop + plotH - h;
    ctx.fillStyle = bar.highlight ? "#c96f4a" : "#1f4d3a";
    ctx.beginPath();
    ctx.roundRect(x, y, barW, h, [5, 5, 0, 0]);
    ctx.fill();
    ctx.fillStyle = "#22302a";
    ctx.font = "700 12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("$" + Math.round(bar.value).toLocaleString("en-AU"), x + barW / 2, y - 18);
    ctx.fillStyle = "#6b756f";
    ctx.font = "12px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    ctx.fillText(bar.label, x + barW / 2, height - 22);
  });
}
