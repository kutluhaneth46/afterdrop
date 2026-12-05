"use client";
import type { TokenReport } from "@/lib/types";
import { f } from "@/lib/i18n";
import { dateFmt, mult, num, pct, price } from "@/lib/format";
import { useI18n } from "./I18n";

/** The teacher's comment: a plain language reading of the numbers, generated from the data. */
export function Comment({ x }: { x: TokenReport }) {
  const { t, lang } = useI18n();
  const c = t.token;
  const share = `${Math.round(x.shareDaysAbove * 100)}%`;
  return (
    <div className="comment">
      <p>{f(c.c1, { sym: x.symbol, dayOne: price(x.dayOne, lang), date: dateFmt(x.dayOneDate, lang), now: price(x.now, lang), ret: pct(x.ret) })}</p>
      <p>{f(c.c2, { sym: x.symbol, solRet: pct(x.solRet), vsSol: pct(x.vsSol) })}</p>
      <p>{f(c.c3, { ath: price(x.ath, lang), athDate: dateFmt(x.athDate, lang), athDays: x.athDays, fromAth: pct(x.fromAth) })}</p>
      <p>{x.lastAboveDate ? f(c.c4Above, { share, last: dateFmt(x.lastAboveDate, lang) }) : f(c.c4Never, { share })}</p>
      {x.supplyGrowth !== null && x.supplyGrowth > 1.05 && <p>{f(c.c5, { growth: mult(x.supplyGrowth) })}</p>}
      {x.onchainSupply && x.supplyNow && 1 - x.supplyNow / x.onchainSupply > 0.1 && (
        <p>{f(c.c7, { minted: num(x.onchainSupply, lang), outside: `${Math.round((1 - x.supplyNow / x.onchainSupply) * 100)}%` })}</p>
      )}
      {x.mintAuthority && <p>{c.c8}</p>}
      {x.holders !== null && x.top10 !== null && <p>{f(c.c6, { holders: num(x.holders, lang), top10: `${Math.round(x.top10 * 100)}%` })}</p>}
    </div>
  );
}
