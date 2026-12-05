"use client";
import { f } from "@/lib/i18n";
import { price, timeFmt } from "@/lib/format";
import { useI18n } from "./I18n";

export function Updated({ at, sol }: { at: string; sol: number }) {
  const { t, lang } = useI18n();
  const time = timeFmt(at, lang);
  return <p className="updated">{f(t.common.updated, { time, sol: price(sol) })}</p>;
}
