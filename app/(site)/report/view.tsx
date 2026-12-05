"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Report } from "@/lib/types";
import { dateFmt, mult, pct, price } from "@/lib/format";
import { useI18n } from "@/components/I18n";
import { Grade } from "@/components/Grade";
import { Spark } from "@/components/Charts";
import { Attribution } from "@/components/Attribution";
import { Updated } from "@/components/Updated";

type SortKey = "date" | "grade" | "ret";

export function ReportView({ r }: { r: Report }) {
  const { t, lang } = useI18n();
  const [sort, setSort] = useState<SortKey>("date");
  const rows = useMemo(() => {
    const x = [...r.tokens];
    if (sort === "grade") x.sort((a, b) => b.vsSol - a.vsSol);
    else if (sort === "ret") x.sort((a, b) => b.ret - a.ret);
    else x.sort((a, b) => a.dayOneDate.localeCompare(b.dayOneDate));
    return x;
  }, [r.tokens, sort]);
  return (
    <div className="page">
      <div className="page-head">
        <h1>{t.report.title}</h1>
        <p>{t.report.lead}</p>
        <Updated at={r.generatedAt} sol={r.solPrice} />
      </div>
      <div className="sheet">
        <div className="toolbar">
          <span className="dim small">{t.report.sort}</span>
          <div className="seg">
            {([["date", t.report.sortDate], ["grade", t.report.sortGrade], ["ret", t.report.sortRet]] as [SortKey, string][]).map(([k, l]) => (
              <button key={k} className={sort === k ? "on" : ""} onClick={() => setSort(k)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="table-wrap">
          <table className="card">
            <thead>
              <tr>
                <th>{t.common.token}</th>
                <th>{t.common.date}</th>
                <th className="num">{t.common.firstClose}</th>
                <th className="num">{t.common.now}</th>
                <th className="num">{t.common.since}</th>
                <th className="num">{t.common.vsSol}</th>
                <th>{t.report.path}</th>
                <th className="num">{t.common.supply}</th>
                <th>{t.common.grade}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((x) => (
                <tr key={x.id}>
                  <td>
                    <Link href={`/airdrop/${x.id}`} className="tok">
                      {x.image && <img src={x.image} alt="" />}
                      <span>{x.symbol}<small>{x.name}</small></span>
                    </Link>
                  </td>
                  <td className="small nowrap">{dateFmt(x.dayOneDate, lang)}</td>
                  <td className="num">{price(x.dayOne, lang)}</td>
                  <td className="num">{price(x.now, lang)}</td>
                  <td className={`num ${x.ret < 0 ? "neg" : "pos"}`}>{pct(x.ret)}</td>
                  <td className={`num ${x.vsSol < 0 ? "neg" : "pos"}`}>{pct(x.vsSol)}</td>
                  <td><Spark path={x.path} /></td>
                  <td className="num">{mult(x.supplyGrowth)}</td>
                  <td><Link href={`/airdrop/${x.id}`} aria-label={`${x.symbol} ${x.grade}`}><Grade g={x.grade} size="sm" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 style={{ marginTop: "1.6rem", fontSize: "1rem" }}>{t.report.legend}</h3>
        <ul className="legend-list">
          <li>{t.report.legendA}</li>
          <li>{t.report.legendB}</li>
          <li>{t.report.legendC}</li>
          <li>{t.report.legendD}</li>
          <li>{t.report.legendF}</li>
        </ul>
        <p className="small dim" style={{ marginTop: "1rem" }}>{t.report.note}</p>
        <Attribution />
      </div>
    </div>
  );
}
