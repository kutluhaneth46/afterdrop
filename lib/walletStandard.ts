"use client";
import { getWallets } from "@wallet-standard/app";
import type { Wallet, WalletAccount } from "@wallet-standard/base";

export type SolWallet = Wallet;

export function solanaWallets(): Wallet[] {
  if (typeof window === "undefined") return [];
  return getWallets()
    .get()
    .filter((w) => w.chains.some((c) => c.startsWith("solana:")) && "standard:connect" in w.features);
}

export function onWalletsChange(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const api = getWallets();
  const a = api.on("register", cb);
  const b = api.on("unregister", cb);
  return () => {
    a();
    b();
  };
}

export async function connect(w: Wallet): Promise<WalletAccount | null> {
  const f = w.features["standard:connect"] as { connect: () => Promise<{ accounts: readonly WalletAccount[] }> };
  const r = await f.connect();
  return r.accounts.find((a) => a.chains.some((c) => c.startsWith("solana:"))) ?? r.accounts[0] ?? null;
}

export async function disconnect(w: Wallet) {
  const f = w.features["standard:disconnect"] as { disconnect: () => Promise<void> } | undefined;
  if (f) await f.disconnect();
}

export function canSign(w: Wallet) {
  return "solana:signMessage" in w.features;
}

export async function signMessage(w: Wallet, account: WalletAccount, text: string): Promise<Uint8Array> {
  const f = w.features["solana:signMessage"] as { signMessage: (...i: { account: WalletAccount; message: Uint8Array }[]) => Promise<{ signature: Uint8Array }[]> };
  const [out] = await f.signMessage({ account, message: new TextEncoder().encode(text) });
  return out.signature;
}
