export function usd(v: number | null | undefined, lang = "en"): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "n/a";
  const loc = numLoc(lang);
  if (Math.abs(v) >= 1e9) return "$" + (v / 1e9).toLocaleString(loc, { maximumFractionDigits: 2 }) + "B";
  if (Math.abs(v) >= 1e6) return "$" + (v / 1e6).toLocaleString(loc, { maximumFractionDigits: 1 }) + "M";
  if (Math.abs(v) >= 1000) return "$" + Math.round(v).toLocaleString(loc);
  if (Math.abs(v) >= 1) return "$" + v.toLocaleString(loc, { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  if (v === 0) return "$0";
  return "$" + v.toLocaleString(loc, { maximumSignificantDigits: 3 });
}
export function price(v: number | null | undefined, lang = "en"): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "n/a";
  const loc = numLoc(lang);
  if (v >= 1) return "$" + v.toLocaleString(loc, { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  return "$" + v.toLocaleString(loc, { maximumSignificantDigits: 3 });
}
export function pct(v: number | null | undefined, digits = 0, sign = true): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "n/a";
  const x = v * 100;
  const d = digits === 0 && (Math.abs(x) < 10 || (Math.abs(x) >= 99 && Math.abs(x) < 100)) ? 1 : digits;
  const s = x.toFixed(d);
  return (sign && x > 0 ? "+" : "") + s.replace("-", "−") + "%";
}
export function num(v: number | null | undefined, lang = "en", digits = 0): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "n/a";
  return v.toLocaleString(numLoc(lang), { maximumFractionDigits: digits });
}
export function mult(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "n/a";
  return v.toFixed(v >= 10 ? 0 : v >= 2 ? 1 : 2) + "×";
}
export function shortAddr(a: string) {
  return a.slice(0, 4) + "…" + a.slice(-4);
}
const AZ_MONTHS = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avq", "sen", "okt", "noy", "dek"];

/** Some browsers ship without Azerbaijani locale data, so az uses the same separators as Turkish and its own month names. */
export function numLoc(lang: string) {
  return lang === "en" ? "en-US" : lang === "az" ? "tr-TR" : lang;
}

export function dateFmt(d: string, lang = "en") {
  const dt = new Date(d + (d.length === 10 ? "T00:00:00Z" : ""));
  if (lang === "az") return `${dt.getUTCDate()} ${AZ_MONTHS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
  const loc = lang === "en" ? "en-GB" : lang === "zh" ? "zh-CN" : lang;
  return dt.toLocaleDateString(loc, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

export function timeFmt(iso: string, lang = "en") {
  const dt = new Date(iso);
  if (lang === "az") return `${dateFmt(iso, "az")}, ${String(dt.getUTCHours()).padStart(2, "0")}:${String(dt.getUTCMinutes()).padStart(2, "0")} UTC`;
  return dt.toLocaleString(lang === "en" ? "en-GB" : lang === "zh" ? "zh-CN" : lang, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";
}
