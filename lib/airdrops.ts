/**
 * The airdrop class. Every entry is a token that reached Solana users through an airdrop
 * or retroactive community distribution. The mint is the Solana address CoinGecko lists
 * under platforms.solana for that coin id, checked on Dec 5 2026.
 */
export type Airdrop = { id: string; symbol: string; name: string; mint: string };

export const AIRDROPS: Airdrop[] = [
  { id: "bonk", symbol: "BONK", name: "Bonk", mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" },
  { id: "pyth-network", symbol: "PYTH", name: "Pyth Network", mint: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3" },
  { id: "jito-governance-token", symbol: "JTO", name: "Jito", mint: "jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL" },
  { id: "wen-4", symbol: "WEN", name: "Wen", mint: "WENWENvqqNya429ubCdR81ZmD69brwQaaBYY6p3LCpk" },
  { id: "jupiter-exchange-solana", symbol: "JUP", name: "Jupiter", mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" },
  { id: "wormhole", symbol: "W", name: "Wormhole", mint: "85VBFQZC9TZkfaptBWjvUw7YbZjy52A6mjtPGjstQAmQ" },
  { id: "zeus-network", symbol: "ZEUS", name: "Zeus Network", mint: "ZEUS1aR7aX8DFFJf5QjWj2ftDDdNTroMNGo8YoQm3Gq" },
  { id: "tensor", symbol: "TNSR", name: "Tensor", mint: "TNSRxcUxoT9xBG3de7PiJyTDYu7kskLqcpddxnEJAS6" },
  { id: "parcl", symbol: "PRCL", name: "Parcl", mint: "4LLbsb5ReP3yEtYzmXewyGjcir5uXtKFURtaEUVC2AHs" },
  { id: "kamino", symbol: "KMNO", name: "Kamino", mint: "KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS" },
  { id: "drift-protocol", symbol: "DRIFT", name: "Drift", mint: "DriFtupJYLTosbwoN8koMbEYSx54aFAVLddWsbksjwg7" },
  { id: "io", symbol: "IO", name: "io.net", mint: "BZLbGTNCSFfoth2GYDtwr7e4imWzpR5jqcUuGEwr646K" },
  { id: "zeta", symbol: "ZEX", name: "Zeta", mint: "ZEXy1pqteRu3n13kdyh4LwPQknkFk3GzmMYMuNadWPo" },
  { id: "sanctum-2", symbol: "CLOUD", name: "Sanctum", mint: "CLoUDKc4Ane7HeQcPpE3YHnznRxhMimJ4MyaUqyHFzAu" },
  { id: "grass", symbol: "GRASS", name: "Grass", mint: "Grass7B4RdKfBCjTKgSqnXkqjwiGvQyFbuSCUJr3XXjs" },
  { id: "magic-eden", symbol: "ME", name: "Magic Eden", mint: "MEFNBXixkEbait3xn9bkm8WsJzXtVsaJEn4c8Sam21u" },
  { id: "pudgy-penguins", symbol: "PENGU", name: "Pudgy Penguins", mint: "2zMMhcVQEXDtdE6vsFS7S7D5oUodfJHE8vd1gnBouauv" },
  { id: "sonic-svm", symbol: "SONIC", name: "Sonic SVM", mint: "SonicxvLud67EceaEzCLRnMTBqzYUUYNr93DBkBdDES" },
  { id: "solayer", symbol: "LAYER", name: "Solayer", mint: "LAYER4xPpTCb3QL8S9u41EAhAX7mhBn8Q6xMTwY2Yzc" },
  { id: "huma-finance", symbol: "HUMA", name: "Huma Finance", mint: "HUMA1821qVDKta3u2ovmfDQeW2fSQouSKE8fkF44wvGw" },
  { id: "meteora", symbol: "MET", name: "Meteora", mint: "METvsvVRapdj9cFLzq4Tr43xK4tAjQfwX76z3n6mWQL" },
  { id: "moonbirds", symbol: "BIRB", name: "Moonbirds", mint: "G7vQWurMkMMm2dU3iZpXYFTHT9Biio4F4gZCrwFpKNwG" },
  { id: "backpack", symbol: "BP", name: "Backpack", mint: "BPxxfRCXkUVhig4HS1Lh7kZqV6SPJhzfEk4x6fVBjPCy" },
  { id: "solstice", symbol: "SLX", name: "Solstice", mint: "SLXdx4BUt2v9uJQNzWqSfzTJ9UKLUDsvxHFMEEdrfgq" },
  { id: "arcium", symbol: "ARX", name: "Arcium", mint: "ARXwZkNAtzPfdcoqQiduJn8EPv9fKiDfGn2KyggyDrFs" },
];

export const BY_ID = Object.fromEntries(AIRDROPS.map((a) => [a.id, a])) as Record<string, Airdrop>;
export const BY_MINT = Object.fromEntries(AIRDROPS.map((a) => [a.mint, a])) as Record<string, Airdrop>;
export const CHECKPOINTS = [7, 30, 90, 180, 365, 730] as const;
