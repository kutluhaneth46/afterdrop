import { CHECKPOINTS, type Airdrop } from "./airdrops";
import type { BaseRate, CurvePoint, Grade, Report, Summary, TokenReport } from "./types";

const DAY = 86_400_000;
export const dkey = (t: number) => new Date(t).toISOString().slice(0, 10);

export function median(xs: number[]): number {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
export function quantile(xs: number[], q: number): number {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

/** Grade on the ratio between holding the airdrop and holding SOL over the same days. */
export function gradeOf(vsSol: number): Grade {
  const r = 1 + vsSol;
  if (r >= 1.25) return "A";
  if (r >= 1) return "B";
  if (r >= 0.6) return "C";
  if (r >= 0.3) return "D";
  return "F";
}
export const GRADE_RULES: { grade: Grade; rule: string }[] = [
  { grade: "A", rule: ">= 1.25" },
  { grade: "B", rule: "1.00 to 1.25" },
  { grade: "C", rule: "0.60 to 1.00" },
  { grade: "D", rule: "0.30 to 0.60" },
  { grade: "F", rule: "< 0.30" },
];

export type Inputs = {
  airdrop: Airdrop;
  chart: { prices: [number, number][]; market_caps: [number, number][] };
  market?: {
    image?: string;
    current_price?: number;
    market_cap?: number;
    fully_diluted_valuation?: number | null;
    circulating_supply?: number | null;
    total_supply?: number | null;
    price_change_percentage_7d_in_currency?: number | null;
    last_updated?: string;
  };
  holders?: { count: number | null; top10: number | null } | null;
  holdersList?: [string, number][] | null;
  mint?: { supply: number; mintAuthority: string | null; freezeAuthority: string | null } | null;
};

/** Daily series keyed by UTC date. The last point of a CoinGecko daily chart is the live price, keyed by its own date. */
function byDay(points: [number, number][]) {
  const m = new Map<string, number>();
  for (const [t, v] of points) if (Number.isFinite(v) && v > 0) m.set(dkey(t), v);
  return m;
}
function lookup(m: Map<string, number>, t: number, back = 3): number | null {
  for (let i = 0; i <= back; i++) {
    const v = m.get(dkey(t - i * DAY));
    if (v) return v;
  }
  return null;
}

export function tokenReport(inp: Inputs, sol: Map<string, number>, solNow: number): TokenReport | null {
  const pts = inp.chart.prices.filter(([, p]) => Number.isFinite(p) && p > 0);
  if (pts.length < 3) return null;
  // Point 0 is the listing day stamp, which is often a placeholder before real trading.
  // Day one is the first full daily close that follows it.
  const [t1, dayOne] = pts[1];
  const nowP = inp.market?.current_price && inp.market.current_price > 0 ? inp.market.current_price : pts[pts.length - 1][1];
  const nowT = inp.market?.last_updated ? Date.parse(inp.market.last_updated) : pts[pts.length - 1][0];
  const series = pts.slice(1);
  series[series.length - 1] = [Math.max(series[series.length - 1][0], nowT), nowP];
  const daysTracked = Math.max(1, Math.round((nowT - t1) / DAY));

  const solAtOne = lookup(sol, t1) ?? NaN;
  const ret = nowP / dayOne - 1;
  const solRet = solNow / solAtOne - 1;
  const vsSol = (1 + ret) / (1 + solRet) - 1;

  let ath = dayOne;
  let athT = t1;
  let above = 0;
  let firstBelowDay: number | null = null;
  let lastAboveT: number | null = null;
  for (const [t, p] of series) {
    if (p > ath) {
      ath = p;
      athT = t;
    }
    if (p >= dayOne) {
      above++;
      if (t > t1) lastAboveT = t;
    } else if (firstBelowDay === null) firstBelowDay = Math.round((t - t1) / DAY);
  }

  const tokMap = byDay(series);
  const checkpoints: Record<string, number | null> = {};
  const solCheckpoints: Record<string, number | null> = {};
  for (const k of CHECKPOINTS) {
    const t = t1 + k * DAY;
    if (t > nowT + DAY / 2) {
      checkpoints[k] = null;
      solCheckpoints[k] = null;
      continue;
    }
    const p = lookup(tokMap, t);
    const s = lookup(sol, t);
    checkpoints[k] = p ? p / dayOne - 1 : null;
    solCheckpoints[k] = s ? s / solAtOne - 1 : null;
  }

  // Implied circulating supply from market cap divided by price.
  const priceDay = byDay(inp.chart.prices);
  let supplyFirst: number | null = null;
  let supplyFirstDate: string | null = null;
  for (const [t, mc] of inp.chart.market_caps) {
    const p = priceDay.get(dkey(t));
    if (mc > 0 && p) {
      supplyFirst = mc / p;
      supplyFirstDate = dkey(t);
      break;
    }
  }
  // Same method at both ends: market cap divided by price, so the ratio is like for like.
  const supplyNow = inp.market?.market_cap && inp.market.market_cap > 0 && nowP > 0 ? inp.market.market_cap / nowP : null;
  const supplyGrowth = supplyFirst && supplyNow ? supplyNow / supplyFirst : null;

  const path: [number, number][] = [];
  const solPath: [number, number][] = [];
  series.forEach(([t, p], i) => {
    const d = Math.round((t - t1) / DAY);
    if (i % 7 === 0 || i === series.length - 1) {
      path.push([d, p / dayOne]);
      const s = i === series.length - 1 ? solNow : lookup(sol, t);
      if (s) solPath.push([d, s / solAtOne]);
    }
  });

  let holdersThen: number | null = null;
  let holdersThenDate: string | null = null;
  if (inp.holdersList && inp.holdersList.length > 1) {
    const target = nowT - 90 * DAY;
    let best = inp.holdersList[0];
    for (const row of inp.holdersList) if (Date.parse(row[0]) <= target) best = row;
    holdersThen = best[1];
    holdersThenDate = best[0].slice(0, 10);
  }

  return {
    id: inp.airdrop.id,
    symbol: inp.airdrop.symbol,
    name: inp.airdrop.name,
    mint: inp.airdrop.mint,
    image: inp.market?.image ?? "",
    listedOn: dkey(pts[0][0]),
    dayOneDate: dkey(t1),
    dayOne,
    now: nowP,
    nowAt: new Date(nowT).toISOString(),
    ret,
    solRet,
    vsSol,
    grade: gradeOf(vsSol),
    ath,
    athDate: dkey(athT),
    athDays: Math.round((athT - t1) / DAY),
    fromAth: nowP / ath - 1,
    daysTracked,
    shareDaysAbove: above / series.length,
    firstBelowDay,
    lastAboveDate: lastAboveT ? dkey(lastAboveT) : null,
    checkpoints,
    solCheckpoints,
    supplyFirst,
    supplyFirstDate,
    supplyNow,
    supplyGrowth,
    marketCap: inp.market?.market_cap ?? 0,
    fdv: inp.market?.fully_diluted_valuation ?? null,
    circulating: inp.market?.circulating_supply ?? null,
    totalSupply: inp.market?.total_supply ?? null,
    change7d: inp.market?.price_change_percentage_7d_in_currency ?? null,
    holders: inp.holders?.count ?? null,
    top10: inp.holders?.top10 ?? null,
    holdersThen,
    holdersThenDate,
    onchainSupply: inp.mint?.supply ?? null,
    mintAuthority: inp.mint?.mintAuthority ?? null,
    freezeAuthority: inp.mint?.freezeAuthority ?? null,
    path,
    solPath,
  };
}

export function curveOf(inputs: Inputs[], maxDay = 730): CurvePoint[] {
  const maps = inputs
    .map((i) => {
      const pts = i.chart.prices.filter(([, p]) => p > 0);
      if (pts.length < 3) return null;
      return { t1: pts[1][0], p1: pts[1][1], m: byDay(pts.slice(1)), last: pts[pts.length - 1][0] };
    })
    .filter(Boolean) as { t1: number; p1: number; m: Map<string, number>; last: number }[];
  const out: CurvePoint[] = [];
  for (let d = 0; d <= maxDay; d++) {
    const vals: number[] = [];
    for (const s of maps) {
      const t = s.t1 + d * DAY;
      if (t > s.last + DAY / 2) continue;
      const p = lookup(s.m, t, 2);
      if (p) vals.push(p / s.p1);
    }
    if (vals.length >= 6) out.push({ day: d, n: vals.length, p25: quantile(vals, 0.25), median: median(vals), p75: quantile(vals, 0.75) });
  }
  return out;
}

export function baseRatesOf(tokens: TokenReport[]): BaseRate[] {
  return CHECKPOINTS.map((day) => {
    const rows = tokens.filter((t) => t.checkpoints[day] !== null && t.checkpoints[day] !== undefined);
    const rets = rows.map((t) => t.checkpoints[day] as number);
    const beat = rows.filter((t) => {
      const s = t.solCheckpoints[day];
      return s !== null && s !== undefined && (1 + (t.checkpoints[day] as number)) / (1 + s) > 1;
    }).length;
    return {
      day,
      n: rows.length,
      shareAbove: rows.length ? rets.filter((r) => r > 0).length / rows.length : NaN,
      median: median(rets),
      shareBeatSol: rows.length ? beat / rows.length : NaN,
    };
  });
}

export function summaryOf(tokens: TokenReport[]): Summary {
  const grades: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  tokens.forEach((t) => grades[t.grade]++);
  const sorted = [...tokens].sort((a, b) => b.vsSol - a.vsSol);
  const sg = tokens.map((t) => t.supplyGrowth).filter((x): x is number => x !== null && Number.isFinite(x));
  const t10 = tokens.map((t) => t.top10).filter((x): x is number => x !== null && Number.isFinite(x));
  return {
    n: tokens.length,
    below: tokens.filter((t) => t.ret < 0).length,
    beatSol: tokens.filter((t) => t.vsSol > 0).length,
    medianRet: median(tokens.map((t) => t.ret)),
    medianVsSol: median(tokens.map((t) => t.vsSol)),
    medianAthDays: median(tokens.map((t) => t.athDays)),
    athWithin30: tokens.filter((t) => t.athDays <= 30).length,
    soldWeekOneBetter: tokens.filter((t) => t.checkpoints[7] !== null && t.checkpoints[7] !== undefined && 1 + t.ret < 1 + (t.checkpoints[7] as number)).length,
    medianSupplyGrowth: sg.length ? median(sg) : null,
    medianTop10: t10.length ? median(t10) : null,
    best: sorted[0]?.id ?? "",
    worst: sorted[sorted.length - 1]?.id ?? "",
    grades,
  };
}

export function buildReport(inputs: Inputs[], solChart: [number, number][], solNow: number, sol24h: number | null, generatedAt: string, mintSlot: number | null = null): Report {
  const sol = byDay(solChart);
  const tokens = inputs.map((i) => tokenReport(i, sol, solNow)).filter((t): t is TokenReport => t !== null);
  tokens.sort((a, b) => a.dayOneDate.localeCompare(b.dayOneDate));
  return {
    generatedAt,
    solPrice: solNow,
    sol24h,
    tokens,
    summary: summaryOf(tokens),
    curve: curveOf(inputs),
    baseRates: baseRatesOf(tokens),
    sources: [
      "/coins/{id}/market_chart",
      "/coins/markets",
      "/onchain/networks/solana/tokens/{mint}/info",
      "/onchain/networks/solana/tokens/{mint}/holders_chart",
      "Solana RPC getMultipleAccounts (mint accounts)",
    ],
    mintSlot,
  };
}
