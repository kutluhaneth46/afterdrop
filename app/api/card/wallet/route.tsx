import { shortAddr, usd } from "@/lib/format";
import { renderCard } from "@/lib/server/card";
import { getReport } from "@/lib/server/report";
import { isAddress, walletCard } from "@/lib/server/wallet";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const address = (u.searchParams.get("address") ?? "").trim();
  if (!isAddress(address)) return new Response("Invalid address", { status: 400 });
  const c = await walletCard(address, await getReport(), u.searchParams.get("sig"), u.searchParams.get("ts"));
  const tone = (a: number, b: number) => (a < b ? "neg" : "pos") as "neg" | "pos";
  return renderCard({
    kicker: "My Solana airdrop report card",
    title: c.holdings.length ? c.holdings.slice(0, 5).map((h) => h.symbol).join(" · ") : "No airdrop tokens held",
    subtitle: `Wallet ${shortAddr(address)} · ${c.holdings.length} airdrop tokens`,
    grade: c.grade,
    rows: [
      { label: "Worth now", value: usd(c.totals.now), tone: tone(c.totals.now, c.totals.first) },
      { label: "At first close prices", value: usd(c.totals.first) },
      { label: "At each all time high", value: usd(c.totals.ath) },
      { label: "If rotated into SOL at first close", value: usd(c.totals.solAlt) },
    ],
    stamp: c.verified ? "Verified by wallet owner" : undefined,
    foot: "afterdrop.kutluhaneth.com · Data provided by CoinGecko",
  });
}
