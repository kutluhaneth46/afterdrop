/**
 * Command line report generator. Pulls the same CoinGecko data as the site and writes
 * report.json and report.md into ./samples. Usage: COINGECKO_API_KEY=... npm run report
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { AIRDROPS } from "../lib/airdrops";
import { buildReport, type Inputs } from "../lib/compute";
import { reportMarkdown } from "../lib/story";
import { readMints } from "../lib/mints";

const BASE = process.env.COINGECKO_API_BASE || "https://pro-api.coingecko.com/api/v3";
const KEY = process.env.COINGECKO_API_KEY;
if (!KEY) {
  console.error("Set COINGECKO_API_KEY first (see .env.example).");
  process.exit(1);
}
async function cg<T>(path: string): Promise<T> {
  const r = await fetch(BASE + path, { headers: { "x-cg-pro-api-key": KEY! } });
  if (!r.ok) throw new Error(`CoinGecko ${r.status} on ${path.split("?")[0]}`);
  return (await r.json()) as T;
}

async function main() {
  const ids = ["solana", ...AIRDROPS.map((a) => a.id)].join(",");
  const markets = await cg<any[]>(`/coins/markets?vs_currency=usd&ids=${ids}&per_page=100&price_change_percentage=7d`);
  const mk = Object.fromEntries(markets.map((m) => [m.id, m]));
  const sol = await cg<any>("/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily");
  const inputs: Inputs[] = [];
  for (const a of AIRDROPS) {
    const chart = await cg<any>(`/coins/${a.id}/market_chart?vs_currency=usd&days=max&interval=daily`);
    const info = await cg<any>(`/onchain/networks/solana/tokens/${a.mint}/info`).catch(() => null);
    const hc = await cg<any>(`/onchain/networks/solana/tokens/${a.mint}/holders_chart?days=max`).catch(() => null);
    const h = info?.data?.attributes?.holders;
    const top = h?.distribution_percentage?.top_10;
    inputs.push({
      airdrop: a,
      chart,
      market: mk[a.id],
      holders: h ? { count: h.count ?? null, top10: top ? Number(top) / 100 : null } : null,
      holdersList: hc?.data?.attributes?.token_holders_list ?? null,
    });
    process.stdout.write(".");
  }
  const m = await readMints(process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com", AIRDROPS.map((a) => a.mint));
  for (const i of inputs) i.mint = m.info[i.airdrop.mint] ?? null;
  const report = buildReport(inputs, sol.prices, mk.solana.current_price, mk.solana.price_change_percentage_24h, new Date().toISOString(), m.slot);
  mkdirSync("samples", { recursive: true });
  writeFileSync("samples/report.json", JSON.stringify(report, null, 1));
  writeFileSync("samples/report.md", reportMarkdown(report));
  console.log(`\nWrote samples/report.json and samples/report.md for ${report.tokens.length} airdrops.`);
}
main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
