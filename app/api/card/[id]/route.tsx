import { BY_ID } from "@/lib/airdrops";
import { pct, price } from "@/lib/format";
import { renderCard } from "@/lib/server/card";
import { getReport } from "@/lib/server/report";

export const revalidate = 1800;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!BY_ID[id]) return new Response("Not found", { status: 404 });
  const r = await getReport();
  const x = r.tokens.find((t) => t.id === id);
  if (!x) return new Response("Not found", { status: 404 });
  return renderCard({
    kicker: "Airdrop report card",
    title: x.name,
    subtitle: `${x.symbol} · first daily close ${x.dayOneDate}`,
    grade: x.grade,
    spark: x.path,
    rows: [
      { label: "First close", value: price(x.dayOne) },
      { label: "Now", value: price(x.now) },
      { label: "Since first close", value: pct(x.ret), tone: x.ret < 0 ? "neg" : "pos" },
      { label: "Against holding SOL", value: pct(x.vsSol), tone: x.vsSol < 0 ? "neg" : "pos" },
    ],
    foot: "afterdrop.kutluhaneth.com · Data provided by CoinGecko",
  });
}
