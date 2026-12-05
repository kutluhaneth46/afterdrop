import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AIRDROPS, BY_ID } from "@/lib/airdrops";
import { getReport } from "@/lib/server/report";
import { TokenView } from "./view";

export const revalidate = 1800;
export function generateStaticParams() {
  return AIRDROPS.map((a) => ({ id: a.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const a = BY_ID[id];
  if (!a) return {};
  const title = `${a.symbol} report card · Afterdrop`;
  return {
    title,
    description: `How the ${a.name} airdrop did after the claim, graded against holding SOL. CoinGecko data.`,
    openGraph: { title, images: [`/api/card/${id}`] },
    twitter: { card: "summary_large_image", images: [`/api/card/${id}`] },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!BY_ID[id]) notFound();
  const r = await getReport();
  const tok = r.tokens.find((x) => x.id === id);
  if (!tok) notFound();
  return <TokenView tok={tok} generatedAt={r.generatedAt} sol={r.solPrice} mintSlot={r.mintSlot} />;
}
