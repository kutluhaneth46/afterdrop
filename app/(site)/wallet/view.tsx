"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import bs58 from "bs58";
import type { WalletAccount } from "@wallet-standard/base";
import type { Grade as G } from "@/lib/types";
import { f } from "@/lib/i18n";
import { num, price, shortAddr, usd } from "@/lib/format";
import { SITE } from "@/lib/config";
import { useI18n } from "@/components/I18n";
import { Grade } from "@/components/Grade";
import { Attribution } from "@/components/Attribution";
import { canSign, connect, disconnect, onWalletsChange, signMessage, solanaWallets, type SolWallet } from "@/lib/walletStandard";

type Holding = { id: string; symbol: string; name: string; mint: string; image: string; amount: number; priceNow: number; valueNow: number; valueFirst: number; valueAth: number; valueSolAlt: number; grade: G };
type Card = { address: string; slot: number; holdings: Holding[]; totals: { now: number; first: number; ath: number; solAlt: number }; grade: G | null; verified: boolean };

const SAMPLE = "86xCnPeV69n6t3DnyGvkKobf9FdN2H9oiVDdaMpo2MMY";
const msgText = (address: string, ts: string) => `Afterdrop report card\nWallet: ${address}\nSigned: ${ts}`;

export function WalletView() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const sp = useSearchParams();
  const [wallets, setWallets] = useState<SolWallet[]>([]);
  const [wallet, setWallet] = useState<SolWallet | null>(null);
  const [account, setAccount] = useState<WalletAccount | null>(null);
  const [input, setInput] = useState("");
  const [card, setCard] = useState<Card | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error" | "invalid">("idle");
  const [sig, setSig] = useState<{ sig: string; ts: string } | null>(null);

  useEffect(() => {
    const up = () => setWallets(solanaWallets());
    up();
    return onWalletsChange(up);
  }, []);

  const load = useCallback(async (address: string, s?: { sig: string; ts: string } | null) => {
    setState("loading");
    setCard(null);
    const q = new URLSearchParams({ address });
    if (s) {
      q.set("sig", s.sig);
      q.set("ts", s.ts);
    }
    try {
      const res = await fetch(`/api/wallet?${q}`);
      if (res.status === 400) return setState("invalid");
      if (!res.ok) return setState("error");
      setCard(await res.json());
      setState("idle");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    const a = sp.get("address");
    if (a) {
      const s = sp.get("sig") && sp.get("ts") ? { sig: sp.get("sig")!, ts: sp.get("ts")! } : null;
      setInput(a);
      setSig(s);
      load(a, s);
    }
  }, [sp, load]);

  const go = (address: string, s?: { sig: string; ts: string } | null) => {
    const q = new URLSearchParams({ address });
    if (s) {
      q.set("sig", s.sig);
      q.set("ts", s.ts);
    }
    router.replace(`/wallet?${q}`, { scroll: false });
  };

  const onConnect = async (w: SolWallet) => {
    try {
      const acc = await connect(w);
      if (!acc) return;
      setWallet(w);
      setAccount(acc);
      setInput(acc.address);
      go(acc.address);
    } catch {
      /* user closed the wallet prompt */
    }
  };
  const onSign = async () => {
    if (!wallet || !account) return;
    const ts = new Date().toISOString();
    try {
      const s = await signMessage(wallet, account, msgText(account.address, ts));
      const v = { sig: bs58.encode(s), ts };
      setSig(v);
      go(account.address, v);
    } catch {
      /* declined */
    }
  };

  const shareUrl = card ? `${SITE}/wallet?address=${card.address}${sig && card.verified ? `&sig=${sig.sig}&ts=${encodeURIComponent(sig.ts)}` : ""}` : "";
  const cardImg = card ? `/api/card/wallet?address=${card.address}${sig && card.verified ? `&sig=${sig.sig}&ts=${encodeURIComponent(sig.ts)}` : ""}` : "";
  const intent = card && card.grade ? `https://x.com/intent/post?text=${encodeURIComponent(f(t.wallet.shareText, { grade: card.grade, now: usd(card.totals.now), first: usd(card.totals.first) }))}&url=${encodeURIComponent(shareUrl)}` : "";
  const own = !!(account && card && account.address === card.address);

  return (
    <div className="page">
      <div className="page-head">
        <h1>{t.wallet.title}</h1>
        <p>{t.wallet.lead}</p>
      </div>
      <div className="sheet wallet-box">
        {account ? (
          <div className="wrow" style={{ alignItems: "center" }}>
            <span className="stamp">{t.wallet.connected}: {shortAddr(account.address)}</span>
            <button className="button small" onClick={async () => { if (wallet) await disconnect(wallet).catch(() => {}); setWallet(null); setAccount(null); }}>{t.wallet.disconnect}</button>
          </div>
        ) : wallets.length ? (
          <div className="wallet-list">
            {wallets.map((w) => (
              <button key={w.name} className="button primary" onClick={() => onConnect(w)}>
                {w.icon && <img src={w.icon} alt="" />}
                {t.wallet.connect}: {w.name}
              </button>
            ))}
          </div>
        ) : (
          <p className="msg">{t.wallet.noWallet}</p>
        )}
        <label className="dim small" htmlFor="addr">{t.wallet.paste}</label>
        <form className="wrow" onSubmit={(e) => { e.preventDefault(); setSig(null); go(input.trim()); }}>
          <input id="addr" type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="9WzD…AWWM" spellCheck={false} autoComplete="off" />
          <button type="submit" className="button primary">{t.wallet.check}</button>
          <button type="button" className="button" onClick={() => { setInput(SAMPLE); setSig(null); go(SAMPLE); }}>{t.wallet.sample}</button>
        </form>
        {state === "loading" && <p className="msg">{t.wallet.reading}</p>}
        {state === "invalid" && <p className="msg err">{t.wallet.invalid}</p>}
        {state === "error" && <p className="msg err">{t.common.error}</p>}
      </div>

      {card && (
        <div className="sheet">
          <div className="report-head">
            <div style={{ flex: 1 }}>
              <p className="kicker mono" style={{ color: "var(--red)", textTransform: "uppercase", letterSpacing: "0.1em", fontSize: "0.78rem", margin: 0 }}>{t.wallet.title}</p>
              <h2 className="mono" style={{ margin: "0.3rem 0", fontSize: "1.3rem", wordBreak: "break-all" }}>{card.address}</h2>
              {card.verified ? <span className="stamp">✓ {t.wallet.verified}</span> : <span className="stamp no">{t.wallet.unverified}</span>}
            </div>
            {card.grade && (
              <div style={{ textAlign: "center" }}>
                <Grade g={card.grade} size="xl" />
                <p className="small dim" style={{ margin: 0 }}>{t.wallet.overall}</p>
              </div>
            )}
          </div>
          {card.holdings.length === 0 ? (
            <p className="msg">{t.wallet.empty}</p>
          ) : (
            <>
              <div className="totals">
                <div><span>{t.wallet.nowValue}</span><b>{usd(card.totals.now, lang)}</b></div>
                <div><span>{t.wallet.firstValue}</span><b>{usd(card.totals.first, lang)}</b></div>
                <div><span>{t.wallet.athValue}</span><b>{usd(card.totals.ath, lang)}</b></div>
                <div><span>{t.wallet.solValue}</span><b>{usd(card.totals.solAlt, lang)}</b></div>
              </div>
              <h3>{t.wallet.holdings}</h3>
              <div className="table-wrap">
                <table className="card">
                  <thead>
                    <tr>
                      <th>{t.common.token}</th>
                      <th className="num">{t.wallet.colAmount}</th>
                      <th className="num">{t.common.now}</th>
                      <th className="num">{t.wallet.colValue}</th>
                      <th className="num">{t.wallet.firstValue}</th>
                      <th>{t.common.grade}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {card.holdings.map((h) => (
                      <tr key={h.mint}>
                        <td><a className="tok" href={`/airdrop/${h.id}`}>{h.image && <img src={h.image} alt="" />}<span>{h.symbol}<small>{h.name}</small></span></a></td>
                        <td className="num">{num(h.amount, lang, 2)}</td>
                        <td className="num">{price(h.priceNow, lang)}</td>
                        <td className="num">{usd(h.valueNow, lang)}</td>
                        <td className="num">{usd(h.valueFirst, lang)}</td>
                        <td><Grade g={h.grade} size="sm" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          <p className="small dim mono" style={{ marginTop: "1rem" }}>{f(t.wallet.readFrom, { slot: num(card.slot, lang) })}</p>
          <Attribution />
          {own && !card.verified && wallet && canSign(wallet) && (
            <div style={{ marginTop: "1.2rem" }}>
              <button className="button" onClick={onSign}>{t.wallet.verify}</button>
              <p className="small dim">{t.wallet.verifyHint}</p>
            </div>
          )}
          {card.holdings.length > 0 && (
            <div style={{ marginTop: "1.5rem" }}>
              <img className="cardimg" src={cardImg} alt="Wallet report card" />
              <ul className="actions row">
                {intent && <li><a className="button primary" href={intent} target="_blank" rel="noreferrer">{t.wallet.shareX}</a></li>}
                <li><a className="button" href={cardImg} download="afterdrop-wallet.png">{t.common.download}</a></li>
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
