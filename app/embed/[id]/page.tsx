import { notFound } from "next/navigation";
import { AIRDROPS, BY_ID } from "@/lib/airdrops";
import { getReport } from "@/lib/server/report";
import { EmbedView } from "./view";

export const revalidate = 1800;
export function generateStaticParams() {
  return AIRDROPS.map((a) => ({ id: a.id }));
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!BY_ID[id]) notFound();
  const r = await getReport();
  const x = r.tokens.find((t) => t.id === id);
  if (!x) notFound();
  return <EmbedView x={x} at={r.generatedAt} />;
}
