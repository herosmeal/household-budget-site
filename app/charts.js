// charts.js — small canvas charts drawn by hand, no libraries.
// Two chart types: a donut for spending by category and a grouped bar
// chart for the six-month income-vs-spending trend. Both redraw from data
// whenever the household's transactions change.

function setupCanvas(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 320;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  return { ctx, width, height };
}

function moneyLabel(value) {
  if (value >= 1000) return "$" + (value / 1000).toFixed(1) + "k";
  return "$" + Math.round(value);
}

// Donut: one slice per category with spending > 0, legend labels beside it.
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 14;
  const inner = radius * 0.62;
  if (total <= 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("No spending yet this month", cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#0f172a";
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(moneyLabel(total), cx, cy - 2);
  ctx.fillStyle = "#64748b";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText("spent in November", cx, cy + 16);
}

// Grouped bars: income (green) vs spending (indigo) for six months.
export function drawTrend(canvas, months) {
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const pad = { top: 18, right: 12, bottom: 28, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent))) * 1.08;
  const slot = plotW / months.length;
  const barW = Math.min(22, slot / 3);

  ctx.strokeStyle = "#e2e8f0";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px system-ui, sans-serif";
  ctx.textAlign = "right";
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (plotH * i) / 4;
    const value = max * (1 - i / 4);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(moneyLabel(value), pad.left - 6, y + 4);
  }

  months.forEach((m, i) => {
    const center = pad.left + slot * i + slot / 2;
    const incomeH = (m.income / max) * plotH;
    const spentH = (m.spent / max) * plotH;
    ctx.fillStyle = "#059669";
    ctx.fillRect(center - barW - 3, pad.top + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = "#4f46e5";
    ctx.fillRect(center + 3, pad.top + plotH - spentH, barW, spentH);
    ctx.fillStyle = "#475569";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(m.month, center, height - 8);
  });

  ctx.textAlign = "left";
  ctx.fillStyle = "#059669";
  ctx.fillRect(pad.left, 2, 10, 10);
  ctx.fillStyle = "#475569";
  ctx.fillText("Income", pad.left + 15, 11);
  ctx.fillStyle = "#4f46e5";
  ctx.fillRect(pad.left + 78, 2, 10, 10);
  ctx.fillStyle = "#475569";
  ctx.fillText("Spending", pad.left + 93, 11);
}

// Horizontal bars for the Reports page: category totals, longest first.
export function drawCategoryBars(canvas, rows) {
  const rowH = 34;
  const height = rows.length * rowH + 12;
  const { ctx, width } = setupCanvas(canvas, height);
  const max = Math.max(...rows.map((r) => r.value), 1);
  const labelW = 118;
  const barX = labelW + 8;
  const barW = width - barX - 70;
  rows.forEach((row, i) => {
    const y = 6 + i * rowH;
    ctx.fillStyle = "#334155";
    ctx.font = "13px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(row.label, 0, y + 15);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(barX, y, barW, 16);
    ctx.fillStyle = row.color;
    ctx.fillRect(barX, y, Math.max(2, (row.value / max) * barW), 16);
    ctx.fillStyle = "#0f172a";
    ctx.font = "600 12px system-ui, sans-serif";
    ctx.fillText("$" + row.value.toFixed(0), barX + barW + 6, y + 13);
  });
}
