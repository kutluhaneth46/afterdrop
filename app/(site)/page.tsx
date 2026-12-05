import { getReport, slim } from "@/lib/server/report";
import { HomeView } from "./home-view";

export const revalidate = 1800;

export default async function Home() {
  const r = await getReport();
  return <HomeView r={slim(r)} />;
}
