/** Reads mint accounts from Solana mainnet: supply, mint authority and freeze authority. Works in Node and on the server. */
export type MintInfo = { supply: number; mintAuthority: string | null; freezeAuthority: string | null };

export async function readMints(rpc: string, mints: string[]): Promise<{ slot: number; info: Record<string, MintInfo> }> {
  const res = await fetch(rpc, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getMultipleAccounts", params: [mints, { encoding: "jsonParsed", commitment: "confirmed" }] }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Solana RPC ${res.status}`);
  const j = await res.json();
  if (j.error) throw new Error(j.error.message);
  const info: Record<string, MintInfo> = {};
  (j.result.value as any[]).forEach((acc, i) => {
    const p = acc?.data?.parsed?.info;
    if (!p) return;
    info[mints[i]] = {
      supply: Number(p.supply) / 10 ** Number(p.decimals),
      mintAuthority: p.mintAuthority ?? null,
      freezeAuthority: p.freezeAuthority ?? null,
    };
  });
  return { slot: j.result.context.slot, info };
}
