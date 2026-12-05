# Afterdrop

**The report card for every major Solana airdrop. Each token is followed from its first daily close to today and graded against one simple alternative: holding SOL over the same days.**

I built Afterdrop for the Long Tail hackathon by CoinGecko API and Superteam, Analytics, Data and Media track. All code in this repository was written from 1 December 2026 onward.

**Live site: [afterdrop.kutluhaneth.com](https://afterdrop.kutluhaneth.com)**

![Afterdrop home](docs/home.png)

## Demo video

In under two minutes I walk through the report card, a token page with its teacher's comment and onchain checks, the airdrop curve, a wallet report card read from Solana mainnet, the press kit and the language switch. The narration and the English subtitles are mine, and the quiet background music is an original pad I generated for the video. The video link is in my hackathon submission.

## The question nobody answers

Every Solana user has claimed an airdrop and asked the same thing: sell now or hold? Dashboards show the price today. Nobody shows what usually happens after the claim, how the whole class of airdrops did against SOL, or what your own airdrop bag would be worth if you had rotated into SOL on day one.

Afterdrop answers that with one fair test and turns the answer into things people can share: letter grades, an airdrop curve, base rates, a personal wallet report card, a press kit and live embeds.

## What it found on 5 December 2026

Numbers are recomputed from CoinGecko data every 30 minutes, so the site will move with the market. On the day I finished the build:

* Only **2 of 25** major Solana airdrops traded above their first daily close, and only **3 of 25** beat simply holding SOL from the same day.
* The median airdrop was **−92%** from its first close and **−86%** against SOL.
* Half of the class set its all time high within **34 days**, and 12 of 25 peaked inside the first month.
* 30 days after launch, **32%** were above their first close. One year after launch, **29%** were.
* Circulating supply grew a median **2.5×** since launch, so even a flat market cap meant a lower price for holders.
* Five mints still have an active mint authority on Solana, and two still have an active freeze authority.

The full output of one run is in [samples/report.md](samples/report.md) and [samples/report.json](samples/report.json).

## Pages

| Page | What it does |
|---|---|
| Home | A short introduction and the headline findings |
| Report card | All 25 airdrops with first close, price now, change, result against SOL, letter grade and a sparkline. Each row opens a token page with a teacher's comment written from the data, the price path against SOL, checkpoints at day 7, 30, 90, 180, 365 and 730, holder data and onchain supply and authority checks |
| The curve | Every token aligned on its own day one: the median path, the middle half of the class and the base rate table |
| Your wallet | Connect a Solana wallet or paste any address. The page reads airdrop token balances from Solana mainnet and prints a personal report card. Signing a plain text message turns it into a verified card |
| Press kit | Headline findings, a ready X thread, a Markdown summary, image cards and live embeds generated from the same data |
| Method | Every formula, every source and every limit |

The site is available in English, Turkish, Spanish, French, Russian, Chinese, Arabic and Azerbaijani.

![Report card](docs/report.png)

![Token page](docs/token.png)

![Airdrop curve](docs/curve.png)

![Wallet report card](docs/wallet.png)

## How the grade works

* **Day one** is the first full daily close on CoinGecko. The listing day stamp is skipped because it is often taken before real trading.
* **Grade ratio** = (price now / first close) / (SOL now / SOL at the same first close).
* **A** is 1.25 or more, **B** is 1 to 1.25, **C** is 0.6 to 1, **D** is 0.3 to 0.6 and **F** is under 0.3.
* **The curve** shows the median and the 25th to 75th percentile band of price divided by first close for each day after launch, once at least six tokens are old enough.
* **Implied circulating supply** is market cap divided by price at the first day with a market cap and again today.

## How the CoinGecko API is used

CoinGecko is the source of every price, market cap and holder figure on the site. All calls run on the server with the Pro API key, results are cached for 30 minutes and the key never reaches the browser.

| Endpoint | Used for |
|---|---|
| `GET /coins/{id}/market_chart?days=max&interval=daily` | Full daily price and market cap history for each airdrop and for SOL. Drives the first close, the grade, the curve, the base rates, all time highs and supply growth |
| `GET /coins/markets` | Current price, market cap and 7 day change for the whole class in one call |
| `GET /onchain/networks/solana/tokens/{mint}/info` | Holder count and the share held by the top 10 wallets for each Solana mint |
| `GET /onchain/networks/solana/tokens/{mint}/holders_chart` | Holder history, used for the 90 day holder comparison |
| `GET /onchain/simple/networks/solana/token_price/{mints}` | Live onchain prices for the wallet report card |

## How Solana is used

* **Mint accounts.** Every token is identified by its Solana mint. `getMultipleAccounts` reads all 25 mint accounts in one call to get minted supply, mint authority and freeze authority, which the token pages compare with circulating supply.
* **Wallet balances.** The wallet page calls `getTokenAccountsByOwner` for both the SPL Token and Token 2022 programs and keeps only the 25 airdrop mints.
* **Wallet connection and signatures.** Wallets connect through Wallet Standard, so Phantom, Solflare, Backpack and others work. A verified card carries an ed25519 signature over a plain text message, checked on the server with tweetnacl. No transaction is ever requested.

## Run it yourself

```bash
git clone https://github.com/kutluhaneth46/afterdrop
cd afterdrop
npm install
cp .env.example .env.local   # add your CoinGecko Pro API key
npm run dev                  # site on http://localhost:3000
npm run report               # writes samples/report.json and samples/report.md
```

| Variable | Meaning |
|---|---|
| `COINGECKO_API_KEY` | CoinGecko Pro API key, server side only |
| `COINGECKO_API_BASE` | Optional, defaults to `https://pro-api.coingecko.com/api/v3` |
| `SOLANA_RPC_URL` | Optional, defaults to the public mainnet RPC |

## API

| Route | Returns |
|---|---|
| `/api/report` | The full report as JSON |
| `/api/wallet?address=...` | A wallet report card as JSON. Add `ts` and `sig` from a signed message to verify ownership |
| `/api/card/class` | Image card for the whole class |
| `/api/card/{id}` | Image card for one airdrop |
| `/api/card/wallet?address=...` | Image card for one wallet |
| `/embed/{id}` | A live embed for blogs, newsletters and Notion |

## Stack

Next.js 16, React 19 and TypeScript, deployed on Vercel. Charts are hand written SVG. Image cards use `next/og`.

## Credits

* Market and onchain token data provided by [CoinGecko](https://www.coingecko.com/en/api?utm_source=afterdrop&utm_medium=referral).
* Layout based on [Story by HTML5 UP](https://html5up.net/story), licensed under CC BY 3.0. See [CREDITS.md](CREDITS.md).
* Nothing on Afterdrop is financial advice.

## License

MIT
