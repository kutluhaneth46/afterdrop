"use client";
import { f } from "@/lib/i18n";
import { price } from "@/lib/format";
import { useI18n } from "./I18n";

export function Updated({ at, sol }: { at: string; sol: number }) {
  const { t, lang } = useI18n();
  const time = new Date(at).toLocaleString(lang === "en" ? "en-GB" : lang === "zh" ? "zh-CN" : lang, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";
  return <p className="updated">{f(t.common.updated, { time, sol: price(sol) })}</p>;
}
