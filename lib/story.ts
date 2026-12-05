import type { Report, TokenReport } from "./types";
import { pct, price, mult } from "./format";

const SITE = "https://afterdrop.kutluhaneth.com";
const t = (r: Report, id: string) => r.tokens.find((x) => x.id === id)!;

/** The headline facts of the class, in plain English, used by the press kit and the CLI. */
export function headlines(r: Report): string[] {
  const s = r.summary;
  const best = t(r, s.best);
  const worst = t(r, s.worst);
  const d365 = r.baseRates.find((b) => b.day === 365);
  const d30 = r.baseRates.find((b) => b.day === 30);
  const out = [
    `${s.n - s.below} of ${s.n} major Solana airdrops trade above their first daily close. ${s.below} are below it.`,
    `The median airdrop is ${pct(s.medianRet)} from its first close. Against simply holding SOL over the same days it is ${pct(s.medianVsSol)}.`,
    `Only ${s.beatSol} of ${s.n} beat SOL since their first close. The top of the class is ${best.symbol} at ${pct(best.vsSol)} versus SOL.`,
    `Half of the class made its all time high within ${Math.round(s.medianAthDays)} days of launch, and ${s.athWithin30} of ${s.n} peaked inside the first month.`,
  ];
  if (d30 && d30.n) out.push(`30 days after launch, ${Math.round(d30.shareAbove * 100)}% of airdrops were above their first close, with a median move of ${pct(d30.median)}.`);
  if (d365 && d365.n) out.push(`One year after launch, ${Math.round(d365.shareAbove * 100)}% were above it (${d365.n} tokens old enough), median ${pct(d365.median)}.`);
  if (s.medianSupplyGrowth) out.push(`Circulating supply has grown a median ${mult(s.medianSupplyGrowth)} since launch, so even flat market caps meant lower prices for holders.`);
  out.push(`Lowest grade: ${worst.symbol}, ${pct(worst.ret)} from its first close of ${price(worst.dayOne)}.`);
  return out;
}

export function tokenLine(x: TokenReport): string {
  return `${x.symbol}: first close ${price(x.dayOne)} on ${x.dayOneDate}, now ${price(x.now)} (${pct(x.ret)}), ${pct(x.vsSol)} vs SOL, grade ${x.grade}.`;
}

export function thread(r: Report): string[] {
  const s = r.summary;
  const best = t(r, s.best);
  const d90 = r.baseRates.find((b) => b.day === 90);
  const posts = [
    `I graded every major Solana airdrop against simply holding SOL from its first daily close.\n\n${s.n - s.below} of ${s.n} are above that close today. Only ${s.beatSol} beat SOL.\n\nThe Afterdrop report card, from @coingecko_api data:`,
    `Median airdrop since its first close: ${pct(s.medianRet)}\nMedian versus holding SOL: ${pct(s.medianVsSol)}\nGrades: ${Object.entries(s.grades).map(([g, n]) => `${g} ${n}`).join(", ")}`,
    `Timing was everything. Half of the class hit its all time high within ${Math.round(s.medianAthDays)} days of launch${d90 && d90.n ? `, and by day 90 only ${Math.round(d90.shareAbove * 100)}% were still above their first close` : ""}.`,
    `Best in class: ${best.symbol}, ${pct(best.ret)} from its first close and ${pct(best.vsSol)} vs SOL.\n\nCheck what your own wallet's airdrops did: ${SITE}/wallet`,
  ];
  return posts;
}

export function reportMarkdown(r: Report): string {
  const lines = [
    `# Afterdrop report card`,
    ``,
    `Generated ${r.generatedAt} from CoinGecko API data. SOL ${price(r.solPrice)}.`,
    ``,
    `## Headlines`,
    ...headlines(r).map((h) => `- ${h}`),
    ``,
    `## The class`,
    ``,
    `| Token | First close | Date | Now | Since first close | vs SOL | Grade | Supply growth |`,
    `|---|---|---|---|---|---|---|---|`,
    ...r.tokens.map((x) => `| ${x.symbol} | ${price(x.dayOne)} | ${x.dayOneDate} | ${price(x.now)} | ${pct(x.ret)} | ${pct(x.vsSol)} | ${x.grade} | ${mult(x.supplyGrowth)} |`),
    ``,
    `## Base rates after launch`,
    ``,
    `| Day | Tokens | Above first close | Median move | Beat SOL |`,
    `|---|---|---|---|---|`,
    ...r.baseRates.map((b) => `| ${b.day} | ${b.n} | ${b.n ? Math.round(b.shareAbove * 100) + "%" : "n/a"} | ${pct(b.median)} | ${b.n ? Math.round(b.shareBeatSol * 100) + "%" : "n/a"} |`),
    ``,
    `Data: CoinGecko API (https://www.coingecko.com/en/api). Method: ${SITE}/method`,
  ];
  return lines.join("\n") + "\n";
}
