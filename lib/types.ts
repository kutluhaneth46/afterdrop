export type Grade = "A" | "B" | "C" | "D" | "F";

export type TokenReport = {
  id: string;
  symbol: string;
  name: string;
  mint: string;
  image: string;
  listedOn: string;
  dayOneDate: string;
  dayOne: number;
  now: number;
  nowAt: string;
  ret: number;
  solRet: number;
  vsSol: number;
  grade: Grade;
  ath: number;
  athDate: string;
  athDays: number;
  fromAth: number;
  daysTracked: number;
  shareDaysAbove: number;
  firstBelowDay: number | null;
  lastAboveDate: string | null;
  checkpoints: Record<string, number | null>;
  solCheckpoints: Record<string, number | null>;
  supplyFirst: number | null;
  supplyFirstDate: string | null;
  supplyNow: number | null;
  supplyGrowth: number | null;
  marketCap: number;
  fdv: number | null;
  circulating: number | null;
  totalSupply: number | null;
  change7d: number | null;
  holders: number | null;
  top10: number | null;
  holdersThen: number | null;
  holdersThenDate: string | null;
  /** Read from the mint account on Solana mainnet */
  onchainSupply: number | null;
  mintAuthority: string | null;
  freezeAuthority: string | null;
  /** [days since day one, price / day one price] at most weekly, plus the last point */
  path: [number, number][];
  /** SOL over the same days, normalised to 1 on the token's day one */
  solPath: [number, number][];
};

export type CurvePoint = { day: number; n: number; p25: number; median: number; p75: number };
export type BaseRate = { day: number; n: number; shareAbove: number; median: number; shareBeatSol: number };

export type Summary = {
  n: number;
  below: number;
  beatSol: number;
  medianRet: number;
  medianVsSol: number;
  medianAthDays: number;
  athWithin30: number;
  soldWeekOneBetter: number;
  medianSupplyGrowth: number | null;
  medianTop10: number | null;
  best: string;
  worst: string;
  grades: Record<string, number>;
};

export type Report = {
  generatedAt: string;
  solPrice: number;
  sol24h: number | null;
  tokens: TokenReport[];
  summary: Summary;
  curve: CurvePoint[];
  baseRates: BaseRate[];
  sources: string[];
  mintSlot: number | null;
};
