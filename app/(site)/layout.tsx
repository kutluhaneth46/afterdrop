import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div id="wrapper" className="paper">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
