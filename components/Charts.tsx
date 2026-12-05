import type { CurvePoint } from "@/lib/types";

const W = 720;
const H = 360;
const PAD = { l: 52, r: 18, t: 18, b: 34 };

function logScale(min: number, max: number) {
  const a = Math.log10(min);
  const b = Math.log10(max);
  return (v: number) => PAD.t + (1 - (Math.log10(Math.max(v, min)) - a) / (b - a)) * (H - PAD.t - PAD.b);
}
function linX(max: number) {
  return (d: number) => PAD.l + (d / Math.max(1, max)) * (W - PAD.l - PAD.r);
}
function ticksLog(min: number, max: number): number[] {
  const out: number[] = [];
  for (let e = Math.floor(Math.log10(min)); e <= Math.ceil(Math.log10(max)); e++) {
    for (const m of [1, 3]) {
      const v = m * 10 ** e;
      if (v >= min * 0.999 && v <= max * 1.001) out.push(v);
    }
  }
  return out;
}
const tickLabel = (v: number) => (v >= 1 ? `${v}×` : `${+v.toPrecision(1)}×`);
function dayTicks(max: number) {
  const step = max > 900 ? 180 : max > 400 ? 90 : max > 120 ? 30 : max > 40 ? 7 : 1;
  const out: number[] = [];
  for (let d = 0; d <= max - step * 0.4; d += step) out.push(d);
  return out;
}
/** Centered rolling mean so single day noise does not dominate the class curve. */
function smooth(pts: CurvePoint[], k = 3): CurvePoint[] {
  return pts.map((c, i) => {
    const w = pts.slice(Math.max(0, i - k), Math.min(pts.length, i + k + 1));
    const m = (f: (x: CurvePoint) => number) => Math.exp(w.reduce((s, x) => s + Math.log(f(x)), 0) / w.length);
    return { ...c, p25: m((x) => x.p25), median: m((x) => x.median), p75: m((x) => x.p75) };
  });
}
const pathOf = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");

/** Token price over its first close against SOL over the same days, log scale with the first close drawn as the line to beat. */
export function PathChart({ path, solPath, labelTok, labelSol, dayLabel }: { path: [number, number][]; solPath: [number, number][]; labelTok: string; labelSol: string; dayLabel: string }) {
  const all = [...path, ...solPath].map((p) => p[1]).filter((v) => v > 0);
  const min = Math.min(0.5, ...all) * 0.85;
  const max = Math.max(2, ...all) * 1.15;
  const maxD = Math.max(...path.map((p) => p[0]), 1);
  const y = logScale(min, max);
  const x = linX(maxD);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={`${labelTok} / ${labelSol}`}>
      <g className="grid">
        {ticksLog(min, max).map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} />
            <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end">{tickLabel(v)}</text>
          </g>
        ))}
        {dayTicks(maxD).map((d) => (
          <text key={d} x={x(d)} y={H - 10} textAnchor="middle">{d}</text>
        ))}
        <text x={4} y={H - 10} textAnchor="start" className="axis-name">{dayLabel}</text>
      </g>
      <line className="par" x1={PAD.l} x2={W - PAD.r} y1={y(1)} y2={y(1)} />
      <path className="line-sol" d={pathOf(solPath.map(([d, v]) => [x(d), y(v)]))} />
      <path className="line-tok" d={pathOf(path.map(([d, v]) => [x(d), y(v)]))} />
      <g className="legend" transform={`translate(${PAD.l + 10},${PAD.t + 8})`}>
        <rect width="230" height="46" rx="4" />
        <line x1="10" x2="34" y1="16" y2="16" className="line-tok" />
        <text x="42" y="20">{labelTok}</text>
        <line x1="10" x2="34" y1="34" y2="34" className="line-sol" />
        <text x="42" y="38">{labelSol}</text>
      </g>
    </svg>
  );
}

/** Median path of the class with the interquartile band. */
export function CurveChart({ curve, labels, maxDay = 730, compact = false }: { curve: CurvePoint[]; labels: { median: string; band: string; par: string; day: string }; maxDay?: number; compact?: boolean }) {
  const pts = smooth(curve.filter((c) => c.day <= maxDay));
  const vals = pts.flatMap((c) => [c.p25, c.p75]);
  const min = Math.min(0.1, ...vals) * 0.9;
  const max = Math.max(1.6, ...vals) * 1.1;
  const y = logScale(min, max);
  const lastDay = pts.length ? pts[pts.length - 1].day : maxDay;
  const x = linX(lastDay);
  const band = pts.map((c) => [x(c.day), y(c.p75)] as [number, number]).concat(pts.slice().reverse().map((c) => [x(c.day), y(c.p25)] as [number, number]));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`chart ${compact ? "compact" : ""}`} role="img" aria-label={labels.median}>
      <g className="grid">
        {ticksLog(min, max).map((v) => (
          <g key={v}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} />
            <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end">{tickLabel(v)}</text>
          </g>
        ))}
        {dayTicks(lastDay).map((d) => (
          <text key={d} x={x(d)} y={H - 10} textAnchor="middle">{d}</text>
        ))}
        <text x={4} y={H - 10} textAnchor="start" className="axis-name">{labels.day}</text>
      </g>
      <path className="band" d={pathOf(band) + "Z"} />
      <line className="par" x1={PAD.l} x2={W - PAD.r} y1={y(1)} y2={y(1)} />
      <text className="par-label" x={PAD.l + 6} y={y(1) - 6} textAnchor="start">{labels.par}</text>
      <path className="line-tok" d={pathOf(pts.map((c) => [x(c.day), y(c.median)]))} />
      {!compact && (
        <g className="legend" transform={`translate(${W - PAD.r - 250},${H - PAD.b - 56})`}>
          <rect width="240" height="46" rx="4" />
          <line x1="10" x2="34" y1="16" y2="16" className="line-tok" />
          <text x="42" y="20">{labels.median}</text>
          <rect x="10" y="28" width="24" height="12" className="band" />
          <text x="42" y="38">{labels.band}</text>
        </g>
      )}
    </svg>
  );
}

export function Spark({ path }: { path: [number, number][] }) {
  const w = 120;
  const h = 32;
  const vals = path.map((p) => p[1]);
  const min = Math.min(...vals, 1);
  const max = Math.max(...vals, 1);
  const maxD = Math.max(...path.map((p) => p[0]), 1);
  const ly = (v: number) => 2 + (1 - (Math.log(v) - Math.log(min)) / (Math.log(max) - Math.log(min) || 1)) * (h - 4);
  const lx = (d: number) => (d / maxD) * w;
  const last = vals[vals.length - 1] ?? 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`spark ${last >= 1 ? "up" : "down"}`} aria-hidden="true">
      <line x1="0" x2={w} y1={ly(1)} y2={ly(1)} className="par" />
      <path d={pathOf(path.map(([d, v]) => [lx(d), ly(v)]))} />
    </svg>
  );
}

export function GradeBars({ grades }: { grades: Record<string, number> }) {
  const max = Math.max(...Object.values(grades), 1);
  return (
    <div className="gradebars">
      {(["A", "B", "C", "D", "F"] as const).map((g) => (
        <div key={g} className={`gb gb-${g}`}>
          <div className="gb-bar" style={{ height: `${(grades[g] / max) * 100}%` }}>
            <span>{grades[g]}</span>
          </div>
          <b>{g}</b>
        </div>
      ))}
    </div>
  );
}
