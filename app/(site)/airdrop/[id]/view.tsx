"use client";
import Link from "next/link";
import type { TokenReport } from "@/lib/types";
import { CHECKPOINTS } from "@/lib/airdrops";
import { f } from "@/lib/i18n";
import { dateFmt, mult, num, pct, price, shortAddr } from "@/lib/format";
import { SITE, cgCoin, solscan } from "@/lib/config";
import { useI18n } from "@/components/I18n";
import { Grade } from "@/components/Grade";
import { PathChart } from "@/components/Charts";
import { Comment } from "@/components/Comment";
import { CopyButton } from "@/components/Copy";
import { Attribution } from "@/components/Attribution";
import { Updated } from "@/components/Updated";

export function TokenView({ tok: x, generatedAt, sol, mintSlot }: { tok: TokenReport; generatedAt: string; sol: number; mintSlot: number | null }) {
  const { t, lang } = useI18n();
  const embed = `<iframe src="${SITE}/embed/${x.id}" width="420" height="300" style="border:0" title="${x.symbol} airdrop report card"></iframe>`;
  const xText = `${x.symbol} airdrop report card: ${pct(x.ret)} since its first close, ${pct(x.vsSol)} against SOL. Grade ${x.grade}.`;
  const intent = `https://x.com/intent/post?text=${encodeURIComponent(xText)}&url=${encodeURIComponent(`${SITE}/airdrop/${x.id}`)}`;
  return (
    <div className="page">
      <p><Link href="/report">← {t.token.back}</Link></p>
      <div className="sheet">
        <div className="report-head">
          {x.image && <img className="logo" src={x.image} alt="" />}
          <div style={{ flex: 1 }}>
            <h1>{x.name}</h1>
            <p className="sub mono">{x.symbol} · {t.common.firstClose} {dateFmt(x.dayOneDate, lang)}</p>
          </div>
          <Grade g={x.grade} size="xl" />
        </div>
        <Updated at={generatedAt} sol={sol} />
      </div>

      <div className="cols">
        <div className="sheet">
          <h2>{t.token.comment}</h2>
          <Comment x={x} />
        </div>
        <div className="sheet">
          <h2>{t.token.stats}</h2>
          <dl className="stats">
            <div><dt>{t.common.firstClose}</dt><dd>{price(x.dayOne, lang)}</dd></div>
            <div><dt>{t.common.now}</dt><dd>{price(x.now, lang)}</dd></div>
            <div><dt>{t.common.since}</dt><dd className={x.ret < 0 ? "neg" : "pos"}>{pct(x.ret)}</dd></div>
            <div><dt>{t.common.vsSol}</dt><dd className={x.vsSol < 0 ? "neg" : "pos"}>{pct(x.vsSol)}</dd></div>
            <div><dt>{t.token.ath}</dt><dd>{price(x.ath, lang)}</dd></div>
            <div><dt>{t.token.athDay}</dt><dd>{x.athDays}</dd></div>
            <div><dt>{t.token.daysAbove}</dt><dd>{Math.round(x.shareDaysAbove * 100)}%</dd></div>
            <div><dt>{t.token.supplyNow}</dt><dd>{mult(x.supplyGrowth)}</dd></div>
            <div><dt>{t.token.holdersNow}</dt><dd>{num(x.holders, lang)}</dd></div>
            <div><dt>{t.token.holders90}</dt><dd>{num(x.holdersThen, lang)}</dd></div>
            <div><dt>{t.token.top10}</dt><dd>{x.top10 === null ? "n/a" : `${Math.round(x.top10 * 100)}%`}</dd></div>
            <div><dt>{t.token.minted}</dt><dd>{num(x.onchainSupply, lang)}</dd></div>
            <div><dt>{t.token.outside}</dt><dd>{x.onchainSupply && x.supplyNow ? `${Math.max(0, Math.round((1 - x.supplyNow / x.onchainSupply) * 100))}%` : "n/a"}</dd></div>
            <div><dt>{t.token.mintAuth}</dt><dd className={x.mintAuthority ? "neg" : ""}>{x.onchainSupply === null ? "n/a" : x.mintAuthority ? t.token.active : t.token.revoked}</dd></div>
            <div><dt>{t.token.freezeAuth}</dt><dd className={x.freezeAuthority ? "neg" : ""}>{x.onchainSupply === null ? "n/a" : x.freezeAuthority ? t.token.active : t.token.revoked}</dd></div>
            <div><dt>{t.token.mint}</dt><dd><a href={solscan("token", x.mint)} target="_blank" rel="noreferrer">{shortAddr(x.mint)}</a></dd></div>
          </dl>
          {mintSlot && <p className="small dim mono" style={{ marginTop: "0.8rem" }}>{f(t.token.onchainNote, { slot: num(mintSlot, lang) })}</p>}
          <p className="small" style={{ marginTop: "0.8rem" }}><a href={cgCoin(x.id)} target="_blank" rel="noreferrer">CoinGecko: {x.name}</a></p>
        </div>
      </div>

      <div className="sheet">
        <h2>{t.token.chartTitle}</h2>
        <PathChart path={x.path} solPath={x.solPath} labelTok={f(t.token.chartTok, { sym: x.symbol })} labelSol={t.token.chartSol} dayLabel={t.common.days} />
        <h3 style={{ marginTop: "1.5rem" }}>{t.token.marks}</h3>
        <div className="table-wrap">
          <table className="card">
            <thead>
              <tr>
                <th>{t.common.day}</th>
                {CHECKPOINTS.map((d) => <th key={d} className="num">{d}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{x.symbol}</td>
                {CHECKPOINTS.map((d) => {
                  const v = x.checkpoints[d];
                  return <td key={d} className={`num ${v === null ? "dim" : v < 0 ? "neg" : "pos"}`}>{v === null ? "n/a" : pct(v)}</td>;
                })}
              </tr>
              <tr>
                <td>SOL</td>
                {CHECKPOINTS.map((d) => {
                  const v = x.solCheckpoints[d];
                  return <td key={d} className={`num dim`}>{v === null ? "n/a" : pct(v)}</td>;
                })}
              </tr>
            </tbody>
          </table>
        </div>
        <Attribution />
      </div>

      <div className="cols">
        <div className="sheet">
          <h2>{t.token.share}</h2>
          <img className="cardimg" src={`/api/card/${x.id}`} alt={`${x.symbol} report card`} />
          <ul className="actions row">
            <li><a className="button primary" href={intent} target="_blank" rel="noreferrer">{t.token.shareX}</a></li>
            <li><a className="button" href={`/api/card/${x.id}`} download={`afterdrop-${x.symbol}.png`}>{t.common.download}</a></li>
          </ul>
        </div>
        <div className="sheet">
          <h2>{t.token.embed}</h2>
          <p className="dim">{t.token.embedHint}</p>
          <pre className="code">{embed}</pre>
          <CopyButton text={embed} />
        </div>
      </div>
    </div>
  );
}
