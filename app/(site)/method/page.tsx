import type { Metadata } from "next";
import { MethodView } from "./view";

export const metadata: Metadata = { title: "Method · Afterdrop" };
export default function Page() {
  return <MethodView />;
}
