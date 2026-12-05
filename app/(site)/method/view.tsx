"use client";
import { AIRDROPS } from "@/lib/airdrops";
import { shortAddr } from "@/lib/format";
import { solscan } from "@/lib/config";
import { useI18n } from "@/components/I18n";
import { Attribution } from "@/components/Attribution";

const SOURCES = [
  ["GET /coins/{id}/market_chart?days=max&interval=daily", "https://docs.coingecko.com/reference/coins-id-market-chart"],
  ["GET /coins/markets", "https://docs.coingecko.com/reference/coins-markets"],
  ["GET /onchain/networks/solana/tokens/{mint}/info", "https://docs.coingecko.com/reference/token-info-contract-address"],
  ["GET /onchain/networks/solana/tokens/{mint}/holders_chart", "https://docs.coingecko.com/reference/token-holders-chart-token-address"],
  ["GET /onchain/simple/networks/solana/token_price/{mints}", "https://docs.coingecko.com/reference/onchain-simple-price"],
  ["Solana RPC getTokenAccountsByOwner", "https://solana.com/docs/rpc/http/gettokenaccountsbyowner"],
  ["Solana RPC getMultipleAccounts", "https://solana.com/docs/rpc/http/getmultipleaccounts"],
];

export function MethodView() {
  const { t } = useI18n();
  const m = t.method;
  return (
    <div className="page">
      <div className="page-head">
        <h1>{m.title}</h1>
        <p>{m.lead}</p>
      </div>
      <div className="cols">
        {([[m.h1, m.p1], [m.h2, m.p2], [m.h3, m.p3], [m.h4, m.p4], [m.h5, m.p5], [m.h6, m.p6], [m.h8, m.p8]] as [string, string][]).map(([h, p]) => (
          <div className="sheet" key={h}>
            <h2>{h}</h2>
            <p>{p}</p>
          </div>
        ))}
      </div>
      <div className="sheet">
        <h2>{m.h7}</h2>
        <ul>
          {SOURCES.map(([l, u]) => (
            <li key={l}><a className="mono small" href={u} target="_blank" rel="noreferrer">{l}</a></li>
          ))}
          <li><a className="mono small" href="/api/report" target="_blank" rel="noreferrer">/api/report</a></li>
        </ul>
        <div className="table-wrap">
          <table className="card">
            <thead><tr><th>{t.common.token}</th><th>CoinGecko id</th><th>{t.token.mint}</th></tr></thead>
            <tbody>
              {AIRDROPS.map((a) => (
                <tr key={a.id}>
                  <td>{a.symbol}, {a.name}</td>
                  <td className="mono small">{a.id}</td>
                  <td className="mono small"><a href={solscan("token", a.mint)} target="_blank" rel="noreferrer">{shortAddr(a.mint)}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Attribution />
      </div>
    </div>
  );
}
