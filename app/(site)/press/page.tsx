import type { Metadata } from "next";
import { getReport, slim } from "@/lib/server/report";
import { headlines, reportMarkdown, thread } from "@/lib/story";
import { PressView } from "./view";

export const revalidate = 1800;
export const metadata: Metadata = { title: "Press kit · Afterdrop" };

export default async function Page() {
  const r = await getReport();
  return <PressView r={slim(r)} heads={headlines(r)} posts={thread(r)} md={reportMarkdown(r)} />;
}
