import "server-only";

const BASE = process.env.COINGECKO_API_BASE || "https://pro-api.coingecko.com/api/v3";

export class CgError extends Error {
  constructor(public status: number, public path: string) {
    super(`CoinGecko ${status} on ${path.split("?")[0]}`);
  }
}

/** Server side CoinGecko Pro call. The key never leaves the server. Responses are cached by Next for `revalidate` seconds. */
export async function cg<T>(path: string, revalidate = 21600): Promise<T> {
  const key = process.env.COINGECKO_API_KEY;
  if (!key) throw new Error("COINGECKO_API_KEY is not set");
  let last: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(BASE + path, {
        headers: { "x-cg-pro-api-key": key, accept: "application/json" },
        next: { revalidate, tags: ["cg"] },
      });
      if (res.status === 429 || res.status >= 500) {
        last = new CgError(res.status, path);
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
        continue;
      }
      if (!res.ok) throw new CgError(res.status, path);
      return (await res.json()) as T;
    } catch (e) {
      last = e;
      if (e instanceof CgError && e.status < 500 && e.status !== 429) throw e;
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw last;
}

export type MarketChart = { prices: [number, number][]; market_caps: [number, number][]; total_volumes: [number, number][] };
export type MarketRow = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  fully_diluted_valuation: number | null;
  circulating_supply: number | null;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_date: string;
  price_change_percentage_24h: number | null;
  price_change_percentage_7d_in_currency?: number | null;
  last_updated: string;
};
export type TokenInfo = {
  data: {
    attributes: {
      holders?: { count: number | null; distribution_percentage?: { top_10?: string } } | null;
      gt_score?: number | null;
      mint_authority?: string | null;
      freeze_authority?: string | null;
    };
  };
};
export type HoldersChart = { data: { attributes: { token_holders_list: [string, number][] } } };
