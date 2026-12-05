import "server-only";
import { unstable_cache } from "next/cache";
import { AIRDROPS } from "../airdrops";
import { buildReport, type Inputs } from "../compute";
import type { Report } from "../types";
import { readMints } from "../mints";
import { cg, type HoldersChart, type MarketChart, type MarketRow, type TokenInfo } from "./cg";

async function pool<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k]);
      }
    }),
  );
  return out;
}

async function load(): Promise<Report> {
  const ids = ["solana", ...AIRDROPS.map((a) => a.id)].join(",");
  const markets = await cg<MarketRow[]>(
    `/coins/markets?vs_currency=usd&ids=${ids}&per_page=100&price_change_percentage=7d`,
    900,
  );
  const mk = Object.fromEntries(markets.map((m) => [m.id, m]));
  const solChart = await cg<MarketChart>("/coins/solana/market_chart?vs_currency=usd&days=max&interval=daily");
  const inputs = await pool(AIRDROPS, 6, async (a): Promise<Inputs> => {
    const [chart, info, hc] = await Promise.all([
      cg<MarketChart>(`/coins/${a.id}/market_chart?vs_currency=usd&days=max&interval=daily`),
      cg<TokenInfo>(`/onchain/networks/solana/tokens/${a.mint}/info`).catch(() => null),
      cg<HoldersChart>(`/onchain/networks/solana/tokens/${a.mint}/holders_chart?days=max`).catch(() => null),
    ]);
    const h = info?.data?.attributes?.holders;
    const top = h?.distribution_percentage?.top_10;
    return {
      airdrop: a,
      chart,
      market: mk[a.id],
      holders: h ? { count: h.count ?? null, top10: top ? Number(top) / 100 : null } : null,
      holdersList: hc?.data?.attributes?.token_holders_list ?? null,
    };
  });
  let mintSlot: number | null = null;
  try {
    const m = await readMints(process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com", AIRDROPS.map((a) => a.mint));
    mintSlot = m.slot;
    for (const i of inputs) i.mint = m.info[i.airdrop.mint] ?? null;
  } catch {
    /* the report still works without the mint read */
  }
  const sol = mk["solana"];
  return buildReport(inputs, solChart.prices, sol.current_price, sol.price_change_percentage_24h, new Date().toISOString(), mintSlot);
}

/** The whole class report, cached for 30 minutes on top of the per request CoinGecko cache. */
export const getReport = unstable_cache(load, ["afterdrop-report-v2"], { revalidate: 1800 });

/** Drops the per token price paths when a page does not draw them, to keep the page payload small. */
export function slim(r: Report): Report {
  return { ...r, tokens: r.tokens.map((t) => ({ ...t, path: [], solPath: [] })) };
}
