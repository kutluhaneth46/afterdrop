"use client";
import Link from "next/link";
import type { Report } from "@/lib/types";
import { f } from "@/lib/i18n";
import { mult, pct } from "@/lib/format";
import { useI18n } from "@/components/I18n";
import { CurveChart, GradeBars } from "@/components/Charts";
import { Grade } from "@/components/Grade";
import { Attribution } from "@/components/Attribution";
import { Updated } from "@/components/Updated";

const share = (x: number | undefined) => (x === undefined || !Number.isFinite(x) ? "n/a" : `${Math.round(x * 100)}%`);

export function HomeView({ r }: { r: Report }) {
  const { t } = useI18n();
  const s = r.summary;
  const b = (d: number) => r.baseRates.find((x) => x.day === d);
  const labels = { median: t.curve.median, band: t.curve.band, par: t.curve.par, day: t.common.days };
  return (
    <>
      <section className="banner style1 orient-left content-align-left image-position-right fullscreen onload-image-fade-in onload-content-fade-right">
        <div className="content">
          <p className="kicker">{t.home.kicker}</p>
          <h1>Afterdrop</h1>
          <p className="major">{t.home.lead}</p>
          <p className="live">{f(t.home.live, { above: s.n - s.below, n: s.n, beat: s.beatSol })}</p>
          <ul className="actions row">
            <li><Link href="/report" className="button primary">{t.home.ctaReport}</Link></li>
            <li><Link href="/wallet" className="button">{t.home.ctaWallet}</Link></li>
          </ul>
          <Updated at={r.generatedAt} sol={r.solPrice} />
        </div>
        <div className="image">
          <CurveChart curve={r.curve} labels={labels} maxDay={730} />
        </div>
      </section>

      <section className="spotlight style1 orient-right content-align-left image-position-center">
        <div className="content">
          <h2>{t.home.s1Title}</h2>
          <p>{t.home.s1Body}</p>
          <ul className="actions row"><li><Link href="/report" className="button">{t.home.s1Btn}</Link></li></ul>
        </div>
        <div className="image">
          <GradeBars grades={s.grades} />
        </div>
      </section>

      <section className="spotlight style1 orient-left content-align-left image-position-center">
        <div className="content">
          <h2>{t.home.s2Title}</h2>
          <p>{f(t.home.s2Body, { s30: share(b(30)?.shareAbove), s365: share(b(365)?.shareAbove) })}</p>
          <ul className="actions row"><li><Link href="/curve" className="button">{t.home.s2Btn}</Link></li></ul>
        </div>
        <div className="image">
          <CurveChart curve={r.curve} labels={labels} maxDay={365} compact />
        </div>
      </section>

      <section className="spotlight style1 orient-right content-align-left image-position-center">
        <div className="content">
          <h2>{t.home.s3Title}</h2>
          <p>{t.home.s3Body}</p>
          <ul className="actions row"><li><Link href="/wallet" className="button">{t.home.s3Btn}</Link></li></ul>
        </div>
        <div className="image">
          <div className="demo-card sheet">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p className="kicker" style={{ margin: 0, fontFamily: "var(--f-mono)", fontSize: "0.75rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--red)" }}>{t.wallet.title}</p>
                <h3 style={{ margin: "0.3rem 0 0" }}>{t.wallet.overall}</h3>
              </div>
              <span className="stamp no">{t.home.sample}</span>
            </div>
            <table className="card" style={{ marginTop: "1rem" }}>
              <tbody>
                {r.tokens.slice(4, 8).map((x) => (
                  <tr key={x.id}>
                    <td><span className="tok">{x.image && <img src={x.image} alt="" />}{x.symbol}</span></td>
                    <td className={`num ${x.ret < 0 ? "neg" : "pos"}`}>{pct(x.ret)}</td>
                    <td><Grade g={x.grade} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="wrapper style1 align-center" style={{ background: "transparent" }}>
        <div className="inner" style={{ maxWidth: 1180 }}>
          <h2>{t.home.findingsTitle}</h2>
          <div className="findings" style={{ textAlign: "start" }}>
            <div className="finding"><span className={`big ${s.medianRet < 0 ? "neg" : ""}`}>{pct(s.medianRet)}</span><p>{t.home.f1}</p></div>
            <div className="finding"><span className={`big ${s.medianVsSol < 0 ? "neg" : ""}`}>{pct(s.medianVsSol)}</span><p>{t.home.f2}</p></div>
            <div className="finding"><span className="big">{Math.round(s.medianAthDays)}</span><p>{t.home.f3}</p></div>
            <div className="finding"><span className="big">{s.athWithin30}/{s.n}</span><p>{t.home.f4}</p></div>
            <div className="finding"><span className="big">{mult(s.medianSupplyGrowth)}</span><p>{t.home.f5}</p></div>
            <div className="finding"><span className="big neg">{s.soldWeekOneBetter}/{s.n}</span><p>{t.home.f6}</p></div>
          </div>
          <Attribution />
        </div>
      </section>

      <section className="wrapper style1 align-center" style={{ background: "transparent", borderTop: "1px solid rgba(31,42,68,.15)" }}>
        <div className="inner">
          <h2>{t.home.pressTitle}</h2>
          <p>{t.home.pressBody}</p>
          <ul className="actions row" style={{ justifyContent: "center" }}><li><Link href="/press" className="button">{t.home.pressBtn}</Link></li></ul>
        </div>
      </section>
    </>
  );
}
