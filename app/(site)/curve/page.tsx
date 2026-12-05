import type { Metadata } from "next";
import { getReport, slim } from "@/lib/server/report";
import { CurveView } from "./view";

export const revalidate = 1800;
export const metadata: Metadata = { title: "The airdrop curve · Afterdrop" };

export default async function Page() {
  return <CurveView r={slim(await getReport())} />;
}
