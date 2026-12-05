export const SITE = "https://afterdrop.kutluhaneth.com";
export const REPO = "https://github.com/kutluhaneth46/afterdrop";
export const LINKS = {
  x: "https://x.com/kutluhaneth",
  telegram: "https://t.me/kutluhaneth",
  github: "https://github.com/kutluhaneth46",
  site: "https://kutluhaneth.com",
};
export const COINGECKO = "https://www.coingecko.com/en/api";
export const solscan = (kind: "token" | "account", a: string) => `https://solscan.io/${kind}/${a}`;
export const cgCoin = (id: string) => `https://www.coingecko.com/en/coins/${id}`;
