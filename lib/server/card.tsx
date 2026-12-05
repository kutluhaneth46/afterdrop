import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Grade } from "../types";

let fonts: { name: string; data: Buffer; weight: 400 | 600 | 700 | 900; style: "normal" }[] | null = null;
async function loadFonts() {
  if (fonts) return fonts;
  const dir = join(process.cwd(), "assets", "fonts");
  const [pf, s4, s7, jb, pm] = await Promise.all(
    ["Playfair-900.ttf", "SourceSans-400.ttf", "SourceSans-700.ttf", "JetBrains-600.ttf", "PermanentMarker.ttf"].map((f) => readFile(join(dir, f))),
  );
  fonts = [
    { name: "Playfair", data: pf, weight: 900, style: "normal" },
    { name: "Source", data: s4, weight: 400, style: "normal" },
    { name: "Source", data: s7, weight: 700, style: "normal" },
    { name: "Mono", data: jb, weight: 600, style: "normal" },
    { name: "Marker", data: pm, weight: 400, style: "normal" },
  ];
  return fonts;
}

const INK = "#1f2a44";
const RED = "#c8312b";
const GREEN = "#2f6f4f";
const PAPER = "#f6f0e0";

export type Row = { label: string; value: string; tone?: "neg" | "pos" };

export function sparkPath(path: [number, number][], w: number, h: number) {
  const vals = path.map((p) => p[1]);
  const min = Math.min(...vals, 1);
  const max = Math.max(...vals, 1);
  const maxD = Math.max(...path.map((p) => p[0]), 1);
  const ly = (v: number) => 4 + (1 - (Math.log(v) - Math.log(min)) / (Math.log(max) - Math.log(min) || 1)) * (h - 8);
  const lx = (d: number) => (d / maxD) * w;
  return { d: path.map(([d, v], i) => `${i ? "L" : "M"}${lx(d).toFixed(1)},${ly(v).toFixed(1)}`).join(""), par: ly(1) };
}

export async function renderCard(opts: { kicker: string; title: string; subtitle?: string; rows: Row[]; grade: Grade | null; foot: string; spark?: [number, number][]; stamp?: string }) {
  const gcol = opts.grade === "A" || opts.grade === "B" ? GREEN : RED;
  const sp = opts.spark && opts.spark.length > 1 ? sparkPath(opts.spark, 520, 90) : null;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: PAPER,
          backgroundImage: "repeating-linear-gradient(to bottom, transparent 0px, transparent 41px, rgba(43,76,155,0.14) 41px, rgba(43,76,155,0.14) 42px)",
          fontFamily: "Source",
          color: INK,
          padding: "48px 60px 40px 0",
        }}
      >
        <div style={{ width: 96, borderRight: "3px solid rgba(200,49,43,0.45)", marginRight: 44, display: "flex" }} />
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ display: "flex", flexDirection: "column", maxWidth: 760 }}>
              <div style={{ fontFamily: "Mono", fontSize: 22, letterSpacing: 4, color: RED, textTransform: "uppercase" }}>{opts.kicker}</div>
              <div style={{ fontFamily: "Playfair", fontSize: opts.title.length > 22 ? 52 : 74, lineHeight: 1.05, marginTop: 10 }}>{opts.title}</div>
              {opts.subtitle && <div style={{ fontSize: 26, color: "#4a5571", marginTop: 6 }}>{opts.subtitle}</div>}
            </div>
            {opts.grade && (
              <div style={{ width: 190, height: 190, borderRadius: 95, border: `8px solid ${gcol}`, display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(-8deg)", color: gcol, fontFamily: "Marker", fontSize: 130, lineHeight: 1 }}>
                {opts.grade}
              </div>
            )}
          </div>
          <div style={{ display: "flex", marginTop: 26, gap: 40 }}>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              {opts.rows.map((r) => (
                <div key={r.label} style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid rgba(31,42,68,0.15)", padding: "8px 0" }}>
                  <span style={{ fontSize: 28 }}>{r.label}</span>
                  <span style={{ fontFamily: "Mono", fontSize: 30, color: r.tone === "neg" ? RED : r.tone === "pos" ? GREEN : INK }}>{r.value}</span>
                </div>
              ))}
            </div>
            {sp && (
              <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 360 }}>
                <svg width="360" height="120" viewBox="0 0 520 90">
                  <line x1="0" x2="520" y1={sp.par} y2={sp.par} stroke={RED} strokeWidth="2" strokeDasharray="8 6" />
                  <path d={sp.d} fill="none" stroke="#2b4c9b" strokeWidth="4" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "auto", fontSize: 22, color: "#4a5571" }}>
            <span style={{ fontFamily: "Playfair", color: INK, fontSize: 30 }}>Afterdrop</span>
            {opts.stamp && <span style={{ fontFamily: "Mono", color: GREEN, border: `3px solid ${GREEN}`, padding: "2px 12px", fontSize: 20 }}>{opts.stamp}</span>}
            <span>{opts.foot}</span>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await loadFonts(), headers: { "cache-control": "public, max-age=600, s-maxage=1800" } },
  );
}
