"use client";
import { useState } from "react";
import type { Report } from "@/lib/types";
import { f } from "@/lib/i18n";
import { pct } from "@/lib/format";
import { useI18n } from "@/components/I18n";
import { CurveChart } from "@/components/Charts";
import { Attribution } from "@/components/Attribution";
import { Updated } from "@/components/Updated";

const share = (x: number | undefined) => (x === undefined || !Number.isFinite(x) ? "n/a" : `${Math.round(x * 100)}%`);

export function CurveView({ r }: { r: Report }) {
  const { t } = useI18n();
  const [range, setRange] = useState(365);
  const s = r.summary;
  const b = (d: number) => r.baseRates.find((x) => x.day === d);
  return (
    <div className="page">
      <div className="page-head">
        <h1>{t.curve.title}</h1>
        <p>{t.curve.lead}</p>
        <Updated at={r.generatedAt} sol={r.solPrice} />
      </div>
      <div className="sheet">
        <div className="toolbar">
          <div className="seg">
            {[90, 365, 730].map((d) => (
              <button key={d} className={range === d ? "on" : ""} onClick={() => setRange(d)}>{d} {t.common.days}</button>
            ))}
          </div>
        </div>
        <CurveChart curve={r.curve} labels={{ median: t.curve.median, band: t.curve.band, par: t.curve.par, day: t.common.days }} maxDay={range} />
        <Attribution />
      </div>
      <div className="cols">
        <div className="sheet">
          <h2>{t.curve.rates}</h2>
          <div className="table-wrap">
            <table className="card">
              <thead>
                <tr>
                  <th>{t.curve.colDay}</th>
                  <th className="num">{t.curve.colN}</th>
                  <th className="num">{t.curve.colAbove}</th>
                  <th className="num">{t.curve.colMedian}</th>
                  <th className="num">{t.curve.colBeat}</th>
                </tr>
              </thead>
              <tbody>
                {r.baseRates.map((x) => (
                  <tr key={x.day}>
                    <td className="mono">{x.day}</td>
                    <td className="num">{x.n}</td>
                    <td className="num">{share(x.shareAbove)}</td>
                    <td className={`num ${x.median < 0 ? "neg" : "pos"}`}>{pct(x.median)}</td>
                    <td className="num">{share(x.shareBeatSol)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="sheet">
          <h2>{t.curve.claimTitle}</h2>
          <div className="comment">
            <p>{f(t.curve.claim1, { s7: share(b(7)?.shareAbove), s30: share(b(30)?.shareAbove) })}</p>
            <p>{f(t.curve.claim2, { weekOne: s.soldWeekOneBetter, n: s.n })}</p>
            <p>{f(t.curve.claim3, { athDays: Math.round(s.medianAthDays) })}</p>
          </div>
          <p className="msg small">{t.curve.caveat}</p>
        </div>
      </div>
    </div>
  );
}
