import type { Metadata } from "next";
import { getReport } from "@/lib/server/report";
import { ReportView } from "./view";

export const revalidate = 1800;
export const metadata: Metadata = { title: "The report card · Afterdrop" };

export default async function Page() {
  return <ReportView r={await getReport()} />;
}
