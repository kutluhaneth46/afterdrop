"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DICTS, HTML_LANG, isLang, type Dict, type Lang } from "@/lib/i18n";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const C = createContext<Ctx>({ lang: "en", t: DICTS.en, setLang: () => {} });

export function I18nProvider({ initial, children }: { initial: Lang; children: React.ReactNode }) {
  const [lang, setL] = useState<Lang>(initial);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (isLang(q) && q !== lang) apply(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const apply = useCallback((l: Lang) => {
    setL(l);
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = HTML_LANG[l];
    document.documentElement.dir = DICTS[l].meta.dir;
  }, []);
  return <C.Provider value={{ lang, t: DICTS[lang], setLang: apply }}>{children}</C.Provider>;
}
export const useI18n = () => useContext(C);
