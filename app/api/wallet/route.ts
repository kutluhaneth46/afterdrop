import { NextResponse } from "next/server";
import { getReport } from "@/lib/server/report";
import { isAddress, walletCard } from "@/lib/server/wallet";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const address = (u.searchParams.get("address") ?? "").trim();
  if (!isAddress(address)) return NextResponse.json({ error: "invalid_address" }, { status: 400 });
  try {
    const card = await walletCard(address, await getReport(), u.searchParams.get("sig"), u.searchParams.get("ts"));
    return NextResponse.json(card, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    return NextResponse.json({ error: "upstream", detail: (e as Error).message.slice(0, 120) }, { status: 502 });
  }
}
