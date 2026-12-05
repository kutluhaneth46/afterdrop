import "server-only";
import bs58 from "bs58";
import nacl from "tweetnacl";
import { BY_MINT } from "../airdrops";
import { gradeOf } from "../compute";
import type { Grade, Report } from "../types";
import { cg } from "./cg";

const RPC = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";
const PROGRAMS = ["TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA", "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb"];

export function isAddress(a: string): boolean {
  try {
    return bs58.decode(a).length === 32;
  } catch {
    return false;
  }
}

export const signMessageText = (address: string, ts: string) => `Afterdrop report card\nWallet: ${address}\nSigned: ${ts}`;

export function verifySignature(address: string, sig: string, ts: string): boolean {
  try {
    const age = Date.now() - Date.parse(ts);
    if (!Number.isFinite(age) || age < -300_000) return false;
    return nacl.sign.detached.verify(new TextEncoder().encode(signMessageText(address, ts)), bs58.decode(sig), bs58.decode(address));
  } catch {
    return false;
  }
}

type RpcAccount = { account: { data: { parsed: { info: { mint: string; tokenAmount: { uiAmount: number | null; uiAmountString: string } } } } } };

async function rpc<T>(method: string, params: unknown[]): Promise<{ result: T }> {
  const res = await fetch(RPC, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Solana RPC ${res.status}`);
  const j = await res.json();
  if (j.error) throw new Error(`Solana RPC: ${j.error.message}`);
  return j;
}

export type Holding = {
  id: string;
  symbol: string;
  name: string;
  mint: string;
  image: string;
  amount: number;
  priceNow: number;
  valueNow: number;
  valueFirst: number;
  valueAth: number;
  valueSolAlt: number;
  grade: Grade;
};
export type WalletCard = {
  address: string;
  slot: number;
  holdings: Holding[];
  totals: { now: number; first: number; ath: number; solAlt: number };
  grade: Grade | null;
  verified: boolean;
  livePrices: boolean;
};

export async function walletCard(address: string, report: Report, sig?: string | null, ts?: string | null): Promise<WalletCard> {
  const amounts = new Map<string, number>();
  let slot = 0;
  for (const programId of PROGRAMS) {
    const r = await rpc<{ context: { slot: number }; value: RpcAccount[] }>("getTokenAccountsByOwner", [address, { programId }, { encoding: "jsonParsed", commitment: "confirmed" }]);
    slot = Math.max(slot, r.result.context.slot);
    for (const v of r.result.value) {
      const info = v.account.data.parsed.info;
      if (!BY_MINT[info.mint]) continue;
      const amt = Number(info.tokenAmount.uiAmountString);
      if (amt > 0) amounts.set(info.mint, (amounts.get(info.mint) ?? 0) + amt);
    }
  }
  const mints = [...amounts.keys()];
  let live: Record<string, string> = {};
  if (mints.length) {
    try {
      const p = await cg<{ data: { attributes: { token_prices: Record<string, string> } } }>(`/onchain/simple/networks/solana/token_price/${mints.join(",")}`, 120);
      live = p.data.attributes.token_prices ?? {};
    } catch {
      live = {};
    }
  }
  const holdings: Holding[] = [];
  for (const [mint, amount] of amounts) {
    const a = BY_MINT[mint];
    const tok = report.tokens.find((x) => x.id === a.id);
    if (!tok) continue;
    const lp = Number(live[mint]);
    const priceNow = Number.isFinite(lp) && lp > 0 ? lp : tok.now;
    holdings.push({
      id: a.id,
      symbol: a.symbol,
      name: a.name,
      mint,
      image: tok.image,
      amount,
      priceNow,
      valueNow: amount * priceNow,
      valueFirst: amount * tok.dayOne,
      valueAth: amount * tok.ath,
      valueSolAlt: amount * tok.dayOne * (1 + tok.solRet),
      grade: tok.grade,
    });
  }
  // dust left behind after a sale is not a holding
  const kept = holdings.filter((h) => Math.max(h.valueNow, h.valueFirst, h.valueAth) >= 0.01);
  holdings.length = 0;
  holdings.push(...kept);
  holdings.sort((x, y) => y.valueFirst - x.valueFirst);
  const totals = holdings.reduce(
    (s, h) => ({ now: s.now + h.valueNow, first: s.first + h.valueFirst, ath: s.ath + h.valueAth, solAlt: s.solAlt + h.valueSolAlt }),
    { now: 0, first: 0, ath: 0, solAlt: 0 },
  );
  return {
    address,
    slot,
    holdings,
    totals,
    grade: totals.solAlt > 0 ? gradeOf(totals.now / totals.solAlt - 1) : null,
    verified: !!(sig && ts && verifySignature(address, sig, ts)),
    livePrices: Object.keys(live).length > 0,
  };
}
