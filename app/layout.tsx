import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Playfair_Display, Source_Sans_3, JetBrains_Mono, Permanent_Marker } from "next/font/google";
import { I18nProvider } from "@/components/I18n";
import { DICTS, HTML_LANG, isLang } from "@/lib/i18n";
import { SITE } from "@/lib/config";
import "./story.css";
import "./globals.css";

const display = Playfair_Display({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--f-display", weight: ["500", "700", "900"] });
const body = Source_Sans_3({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--f-body-n", weight: ["400", "600", "700"] });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--f-mono-n", weight: ["400", "600"] });
const marker = Permanent_Marker({ subsets: ["latin"], variable: "--f-marker", weight: "400" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Afterdrop, the report card for Solana airdrops",
  description:
    "Every major Solana airdrop followed from its first daily close to today and graded against holding SOL over the same days. Built on CoinGecko data and Solana mainnet reads.",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "Afterdrop, the report card for Solana airdrops",
    description: "How every major Solana airdrop did after the claim, graded against holding SOL.",
    url: SITE,
    images: ["/api/card/class"],
  },
  twitter: { card: "summary_large_image", images: ["/api/card/class"] },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = (await cookies()).get("lang")?.value;
  const lang = isLang(c) ? c : "en";
  return (
    <html lang={HTML_LANG[lang]} dir={DICTS[lang].meta.dir} className={`${display.variable} ${body.variable} ${mono.variable} ${marker.variable}`}>
      <body>
        <I18nProvider initial={lang}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
