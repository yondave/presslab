function getChartPalette() {
  const isDark = document.body.dataset.theme === 'darkroom';
  return {
    grid: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(20,24,31,0.08)',
    label: isDark ? '#8f9bb0' : '#647082',
    wpmLine: isDark ? '#ff9a52' : '#e85d24',
    wpmFillTop: isDark ? 'rgba(255,154,82,0.34)' : 'rgba(232,93,36,0.24)',
    wpmFillBottom: isDark ? 'rgba(255,154,82,0.02)' : 'rgba(232,93,36,0.01)',
    rawLine: isDark ? 'rgba(148,163,184,0.55)' : 'rgba(100,112,130,0.48)',
    accLine: isDark ? '#4ade80' : '#16a34a',
    accFillTop: isDark ? 'rgba(74,222,128,0.28)' : 'rgba(22,163,74,0.2)',
    accFillBottom: isDark ? 'rgba(74,222,128,0.02)' : 'rgba(22,163,74,0.01)',
    errorDot: isDark ? '#f87171' : '#dc2626',
    pointBg: isDark ? '#141923' : '#ffffff'
  };
}

function setupHiDpiCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(240, rect.width || canvas.width || 420);
  const height = Math.max(130, rect.height || canvas.height || 150);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

function drawSmoothPath(ctx, points) {
  if (points.length === 0) return;
  ctx.moveTo(points[0].x, points[0].y);
  if (points.length === 1) return;
  if (points.length === 2) {
    ctx.lineTo(points[1].x, points[1].y);
    return;
  }
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
}

function drawEmptyMessage(ctx, width, height, palette, text) {
  ctx.fillStyle = palette.label;
  ctx.font = '500 12px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2);
}

export function renderSpeedChart(canvas, samples) {
  if (!canvas) return;
  const palette = getChartPalette();
  const { ctx, width, height } = setupHiDpiCanvas(canvas);
  ctx.clearRect(0, 0, width, height);

  if (!samples || samples.length < 2) {
    drawEmptyMessage(ctx, width, height, palette, 'Type a bit longer to see your speed curve');
    return;
  }

  const pad = { top: 16, right: 14, bottom: 24, left: 36 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxTime = Math.max(1, samples[samples.length - 1].t);
  const peakVal = Math.max(
    40,
    ...samples.map((s) => Math.max(s.wpm, s.rawWpm))
  );
  const maxY = Math.ceil(peakVal / 20) * 20;

  const toX = (t) => pad.left + (t / maxTime) * plotW;
  const toY = (v) => pad.top + plotH - (Math.max(0, Math.min(maxY, v)) / maxY) * plotH;

  // Horizontal grid lines + labels
  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  ctx.fillStyle = palette.label;
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  const ticks = 4;
  for (let i = 0; i <= ticks; i++) {
    const val = Math.round((maxY / ticks) * i);
    const y = toY(val);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(String(val), pad.left - 8, y);
  }

  // Time axis labels
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const timeTicks = Math.min(5, Math.max(2, Math.floor(maxTime)));
  for (let i = 0; i <= timeTicks; i++) {
    const t = (maxTime / timeTicks) * i;
    const x = toX(t);
    ctx.fillText(`${Math.round(t)}s`, x, height - pad.bottom + 7);
  }

  // Raw WPM dashed line
  const rawPts = samples.map((s) => ({ x: toX(s.t), y: toY(s.rawWpm) }));
  ctx.save();
  ctx.beginPath();
  drawSmoothPath(ctx, rawPts);
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = palette.rawLine;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Net WPM area fill
  const wpmPts = samples.map((s) => ({ x: toX(s.t), y: toY(s.wpm) }));
  const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
  grad.addColorStop(0, palette.wpmFillTop);
  grad.addColorStop(1, palette.wpmFillBottom);
  ctx.beginPath();
  drawSmoothPath(ctx, wpmPts);
  ctx.lineTo(wpmPts[wpmPts.length - 1].x, pad.top + plotH);
  ctx.lineTo(wpmPts[0].x, pad.top + plotH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Net WPM line
  ctx.beginPath();
  drawSmoothPath(ctx, wpmPts);
  ctx.strokeStyle = palette.wpmLine;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Error dots on buckets where errors happened
  samples.forEach((s) => {
    if (s.errorsInBucket > 0) {
      const x = toX(s.t);
      const y = toY(s.wpm);
      ctx.beginPath();
      ctx.arc(x, y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = palette.errorDot;
      ctx.fill();
      ctx.strokeStyle = palette.pointBg;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  });
}

export function renderAccuracyChart(canvas, samples) {
  if (!canvas) return;
  const palette = getChartPalette();
  const { ctx, width, height } = setupHiDpiCanvas(canvas);
  ctx.clearRect(0, 0, width, height);

  if (!samples || samples.length < 2) {
    drawEmptyMessage(ctx, width, height, palette, 'Type a bit longer to see your accuracy trend');
    return;
  }

  const pad = { top: 16, right: 14, bottom: 24, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxTime = Math.max(1, samples[samples.length - 1].t);
  const lowestAcc = Math.min(...samples.map((s) => s.acc));
  const minY = Math.max(0, Math.floor((lowestAcc - 8) / 10) * 10);
  const maxY = 100;
  const spanY = Math.max(10, maxY - minY);

  const toX = (t) => pad.left + (t / maxTime) * plotW;
  const toY = (v) => pad.top + plotH - (Math.max(minY, Math.min(maxY, v)) - minY) / spanY * plotH;

  // Grid lines + % labels
  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  ctx.fillStyle = palette.label;
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';

  const ticks = 3;
  for (let i = 0; i <= ticks; i++) {
    const val = Math.round(minY + (spanY / ticks) * i);
    const y = toY(val);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(`${val}%`, pad.left - 8, y);
  }

  // Time axis labels
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const timeTicks = Math.min(5, Math.max(2, Math.floor(maxTime)));
  for (let i = 0; i <= timeTicks; i++) {
    const t = (maxTime / timeTicks) * i;
    const x = toX(t);
    ctx.fillText(`${Math.round(t)}s`, x, height - pad.bottom + 7);
  }

  const pts = samples.map((s) => ({ x: toX(s.t), y: toY(s.acc) }));
  const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
  grad.addColorStop(0, palette.accFillTop);
  grad.addColorStop(1, palette.accFillBottom);
  ctx.beginPath();
  drawSmoothPath(ctx, pts);
  ctx.lineTo(pts[pts.length - 1].x, pad.top + plotH);
  ctx.lineTo(pts[0].x, pad.top + plotH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  drawSmoothPath(ctx, pts);
  ctx.strokeStyle = palette.accLine;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Final point highlight
  const last = pts[pts.length - 1];
  ctx.beginPath();
  ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
  ctx.fillStyle = palette.accLine;
  ctx.fill();
  ctx.strokeStyle = palette.pointBg;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
