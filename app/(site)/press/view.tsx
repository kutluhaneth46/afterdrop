"use client";
import { useState } from "react";
import type { Report } from "@/lib/types";
import { f } from "@/lib/i18n";
import { SITE } from "@/lib/config";
import { useI18n } from "@/components/I18n";
import { CopyButton } from "@/components/Copy";
import { Attribution } from "@/components/Attribution";
import { Updated } from "@/components/Updated";

export function PressView({ r, heads, posts, md }: { r: Report; heads: string[]; posts: string[]; md: string }) {
  const { t } = useI18n();
  const [pick, setPick] = useState(r.tokens[0]?.id ?? "");
  const embed = `<iframe src="${SITE}/embed/${pick}" width="420" height="300" style="border:0" title="Airdrop report card"></iframe>`;
  return (
    <div className="page">
      <div className="page-head">
        <h1>{t.press.title}</h1>
        <p>{t.press.lead}</p>
        <Updated at={r.generatedAt} sol={r.solPrice} />
      </div>
      <p className="msg small">{t.press.englishNote}</p>
      <div className="sheet">
        <h2>{t.press.headlines}</h2>
        <ol className="headlines">{heads.map((h) => <li key={h}>{h}</li>)}</ol>
        <CopyButton text={heads.map((h) => `• ${h}`).join("\n")} />
        <Attribution />
      </div>
      <div className="cols">
        <div className="sheet">
          <h2>{t.press.thread}</h2>
          {posts.map((p, i) => (
            <div key={i} className="thread-post">
              <header><span>{f(t.press.post, { i: i + 1 })} · {p.length}/280</span><CopyButton text={p} /></header>
              {p}
            </div>
          ))}
        </div>
        <div className="sheet">
          <h2>{t.press.markdown}</h2>
          <textarea className="code" readOnly rows={22} value={md} />
          <CopyButton text={md} />
        </div>
      </div>
      <div className="sheet">
        <h2>{t.press.cards}</h2>
        <p className="dim">{t.press.cardsHint}</p>
        <div className="cols">
          <div>
            <h3>{t.press.classCard}</h3>
            <img className="cardimg" src="/api/card/class" alt="Class report card" />
            <ul className="actions row"><li><a className="button small" href="/api/card/class" download="afterdrop-class.png">{t.common.download}</a></li></ul>
          </div>
          <div>
            <h3>{t.press.tokenCard}</h3>
            <img className="cardimg" src={`/api/card/${pick}`} alt="Token report card" />
            <ul className="actions row"><li><a className="button small" href={`/api/card/${pick}`} download={`afterdrop-${pick}.png`}>{t.common.download}</a></li></ul>
          </div>
        </div>
      </div>
      <div className="sheet">
        <h2>{t.press.embeds}</h2>
        <div className="toolbar">
          <label className="dim small" htmlFor="pick">{t.press.embedPick}</label>
          <select id="pick" value={pick} onChange={(e) => setPick(e.target.value)} style={{ maxWidth: 260, background: "#fff", color: "var(--ink)", height: "2.4rem" }}>
            {r.tokens.map((x) => <option key={x.id} value={x.id}>{x.symbol}, {x.name}</option>)}
          </select>
        </div>
        <div className="cols">
          <iframe src={`/embed/${pick}`} width="420" height="300" style={{ border: "1px solid rgba(31,42,68,.2)", maxWidth: "100%" }} title="Embed preview" />
          <div>
            <pre className="code">{embed}</pre>
            <CopyButton text={embed} />
          </div>
        </div>
      </div>
    </div>
  );
}
