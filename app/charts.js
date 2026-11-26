// Hearth Ledger — small SVG charts, drawn by hand, no library.
// Every chart is built from the numbers it is given, so the picture
// on screen can never disagree with the ledger underneath it.

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

// Donut of spending by category. Returns an SVG string with a legend.
export function spendingDonut(slices, total) {
  const cx = 110;
  const cy = 110;
  const r = 84;
  const inner = 58;
  let angle = -Math.PI / 2;
  const parts = [];
  for (const s of slices) {
    if (s.value <= 0) continue;
    const frac = s.value / total;
    // A slice that is the whole pie cannot be drawn as one arc (its
    // start and end points coincide), so draw it as a full ring.
    if (frac >= 0.999) {
      parts.push(
        `<circle cx="${cx}" cy="${cy}" r="${(r + inner) / 2}" fill="none" stroke="${s.color}" stroke-width="${r - inner}"/>`,
      );
      angle += frac * Math.PI * 2;
      continue;
    }
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    parts.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} ` +
        `L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${s.color}"/>`,
    );
  }
  const legend = slices
    .map(
      (s) =>
        `<li><span class="dot" style="background:${s.color}"></span>${s.label}` +
        `<b>${money(s.value)}</b><span class="pct">${Math.round((s.value / total) * 100)}%</span></li>`,
    )
    .join('');
  return (
    `<div class="donut-wrap"><svg viewBox="0 0 220 220" role="img" aria-label="Spending by category chart">` +
    parts.join('') +
    `<text x="110" y="104" text-anchor="middle" class="donut-total">${money(total)}</text>` +
    `<text x="110" y="126" text-anchor="middle" class="donut-label">spent in November</text></svg>` +
    `<ul class="legend">${legend}</ul></div>`
  );
}

// Vertical bars for the six-month spending trend.
export function trendBars(points) {
  const w = 560;
  const h = 220;
  const pad = 34;
  const max = Math.max(...points.map((p) => p.spent)) * 1.12;
  const bw = (w - pad * 2) / points.length;
  const bars = points
    .map((p, i) => {
      const bh = ((p.spent / max) * (h - pad - 26)).toFixed(1);
      const x = pad + i * bw + 14;
      const y = h - 26 - bh;
      const last = i === points.length - 1;
      return (
        `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 28).toFixed(1)}" height="${bh}" rx="5" ` +
        `fill="${last ? '#c96f3f' : '#1d4a38'}" opacity="${last ? 1 : 0.82}"/>` +
        `<text x="${(x + (bw - 28) / 2).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" class="bar-value">${money(p.spent)}</text>` +
        `<text x="${(x + (bw - 28) / 2).toFixed(1)}" y="${h - 8}" text-anchor="middle" class="bar-label">${p.month}</text>`
      );
    })
    .join('');
  return (
    `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Monthly spending trend chart" class="trend">${bars}</svg>`
  );
}

// Horizontal progress bar: spent against a monthly plan.
export function planBar(spent, plan, color) {
  const pct = Math.min(100, Math.round((spent / plan) * 100));
  const over = spent > plan;
  return (
    `<div class="planbar"><div class="planbar-fill${over ? ' over' : ''}" style="width:${pct}%;background:${color}"></div></div>` +
    `<div class="planbar-note">${money(spent)} of ${money(plan)} · ${pct}%${over ? ` · $${Math.round(spent - plan)} over` : ''}</div>`
  );
}
