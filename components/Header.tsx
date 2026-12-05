"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANGS, NATIVE, type Lang } from "@/lib/i18n";
import { useI18n } from "./I18n";

export function Header() {
  const { t, lang, setLang } = useI18n();
  const path = usePathname();
  const items: [string, string][] = [
    ["/report", t.nav.report],
    ["/curve", t.nav.curve],
    ["/wallet", t.nav.wallet],
    ["/press", t.nav.press],
    ["/method", t.nav.method],
  ];
  return (
    <header className="topbar">
      <Link href="/" className="brand" aria-label="Afterdrop home">
        <span className="brand-mark" aria-hidden="true">A</span>
        <span>Afterdrop</span>
      </Link>
      <nav>
        {items.map(([href, label]) => (
          <Link key={href} href={href} className={path?.startsWith(href) ? "on" : ""}>
            {label}
          </Link>
        ))}
      </nav>
      <label className="lang">
        <span className="sr">{t.nav.lang}</span>
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label={t.nav.lang}>
          {LANGS.map((l) => (
            <option key={l} value={l}>
              {NATIVE[l]}
            </option>
          ))}
        </select>
      </label>
    </header>
  );
}
