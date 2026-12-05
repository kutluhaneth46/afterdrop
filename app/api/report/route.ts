import { NextResponse } from "next/server";
import { getReport } from "@/lib/server/report";

export const revalidate = 1800;

/** The full computed report as JSON, so anyone can check or reuse the numbers. */
export async function GET() {
  const r = await getReport();
  return NextResponse.json({ ...r, attribution: "Data provided by CoinGecko, https://www.coingecko.com/en/api" }, { headers: { "access-control-allow-origin": "*" } });
}
