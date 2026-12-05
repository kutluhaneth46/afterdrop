import en, { type Dict } from "./en";
import tr from "./tr";
import es from "./es";
import fr from "./fr";
import ru from "./ru";
import zh from "./zh";
import ar from "./ar";
import az from "./az";

export const LANGS = ["en", "tr", "es", "fr", "ru", "zh", "ar", "az"] as const;
export type Lang = (typeof LANGS)[number];
export const NATIVE: Record<Lang, string> = {
  en: "English",
  tr: "Türkçe",
  es: "Español",
  fr: "Français",
  ru: "Русский",
  zh: "中文",
  ar: "العربية",
  az: "Azərbaycanca",
};
export const HTML_LANG: Record<Lang, string> = { en: "en", tr: "tr", es: "es", fr: "fr", ru: "ru", zh: "zh-CN", ar: "ar", az: "az" };
export const DICTS: Record<Lang, Dict> = { en, tr, es, fr, ru, zh, ar, az };
export const isLang = (x: unknown): x is Lang => typeof x === "string" && (LANGS as readonly string[]).includes(x);
export type { Dict };

/** Fills {placeholders} in a dictionary string. */
export function f(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}
