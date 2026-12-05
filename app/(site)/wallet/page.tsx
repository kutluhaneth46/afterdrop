import type { Metadata } from "next";
import { Suspense } from "react";
import { WalletView } from "./view";

export const metadata: Metadata = {
  title: "Your airdrop report card · Afterdrop",
  openGraph: { images: ["/api/card/class"] },
};

export default function Page() {
  return (
    <Suspense>
      <WalletView />
    </Suspense>
  );
}
