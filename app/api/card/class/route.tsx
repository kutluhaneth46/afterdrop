import { pct } from "@/lib/format";
import { renderCard } from "@/lib/server/card";
import { getReport } from "@/lib/server/report";

export const revalidate = 1800;

export async function GET() {
  const r = await getReport();
  const s = r.summary;
  const d90 = r.baseRates.find((b) => b.day === 90);
  return renderCard({
    kicker: "Solana airdrops after the claim",
    title: `${s.n - s.below} of ${s.n} are above their first close`,
    subtitle: `Graded against holding SOL over the same days`,
    grade: null,
    rows: [
      { label: "Median since first close", value: pct(s.medianRet), tone: s.medianRet < 0 ? "neg" : "pos" },
      { label: "Median against SOL", value: pct(s.medianVsSol), tone: s.medianVsSol < 0 ? "neg" : "pos" },
      { label: "Beat SOL", value: `${s.beatSol} of ${s.n}` },
      { label: "Above first close at day 90", value: d90 && d90.n ? `${Math.round(d90.shareAbove * 100)}%` : "n/a" },
      { label: "Grades A B C D F", value: ["A", "B", "C", "D", "F"].map((g) => s.grades[g]).join(" · ") },
    ],
    foot: "afterdrop.kutluhaneth.com · Data provided by CoinGecko",
  });
}
