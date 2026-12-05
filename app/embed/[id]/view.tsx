"use client";
import type { TokenReport } from "@/lib/types";
import { pct, price } from "@/lib/format";
import { SITE } from "@/lib/config";
import { useI18n } from "@/components/I18n";
import { Grade } from "@/components/Grade";
import { Spark } from "@/components/Charts";
import { Attribution } from "@/components/Attribution";

export function EmbedView({ x, at }: { x: TokenReport; at: string }) {
  const { t } = useI18n();
  return (
    <div className="embed">
      <div className="top">
        {x.image && <img src={x.image} alt="" width={36} height={36} style={{ borderRadius: "50%" }} />}
        <div style={{ flex: 1 }}>
          <h3>{x.name}</h3>
          <div className="meta mono">{t.common.firstClose} {x.dayOneDate}</div>
        </div>
        <Grade g={x.grade} size="md" />
      </div>
      <table className="card" style={{ marginTop: "0.6rem" }}>
        <tbody>
          <tr><td>{t.common.firstClose}</td><td className="num">{price(x.dayOne)}</td></tr>
          <tr><td>{t.common.now}</td><td className="num">{price(x.now)}</td></tr>
          <tr><td>{t.common.since}</td><td className={`num ${x.ret < 0 ? "neg" : "pos"}`}>{pct(x.ret)}</td></tr>
          <tr><td>{t.common.vsSol}</td><td className={`num ${x.vsSol < 0 ? "neg" : "pos"}`}>{pct(x.vsSol)}</td></tr>
        </tbody>
      </table>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.4rem" }}>
        <Spark path={x.path} />
        <a href={`${SITE}/airdrop/${x.id}`} target="_blank" rel="noreferrer" className="small">Afterdrop ↗</a>
      </div>
      <Attribution />
      <p className="meta mono" style={{ margin: 0 }}>{at.slice(0, 16).replace("T", " ")} UTC</p>
    </div>
  );
}
