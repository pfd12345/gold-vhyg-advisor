import { TickerConfig } from "./types";

export interface CuratedGroup {
  label: string;
  tickers: TickerConfig[];
}

export const CURATED_TICKERS: CuratedGroup[] = [
  {
    label: "Precious Metals",
    tickers: [
      { symbol: "GLD", name: "SPDR Gold Trust", type: "ETF", currency: "USD" },
      { symbol: "IAU", name: "iShares Gold Trust", type: "ETF", currency: "USD" },
      { symbol: "SLV", name: "iShares Silver Trust", type: "ETF", currency: "USD" },
      { symbol: "PPLT", name: "abrdn Physical Platinum ETF", type: "ETF", currency: "USD" },
      { symbol: "SGOL", name: "abrdn Physical Gold ETF", type: "ETF", currency: "USD" },
    ],
  },
  {
    label: "Global & International ETFs",
    tickers: [
      { symbol: "VHYG", name: "Vanguard FTSE All-World ETF", type: "ETF", currency: "USD" },
      { symbol: "ACWI", name: "iShares MSCI ACWI ETF", type: "ETF", currency: "USD" },
      { symbol: "VEU", name: "Vanguard FTSE All-World ex-US", type: "ETF", currency: "USD" },
      { symbol: "EFA", name: "iShares MSCI EAFE ETF", type: "ETF", currency: "USD" },
      { symbol: "EEM", name: "iShares MSCI Emerging Markets", type: "ETF", currency: "USD" },
      { symbol: "VXUS", name: "Vanguard Total International Stock", type: "ETF", currency: "USD" },
    ],
  },
  {
    label: "US Equity ETFs",
    tickers: [
      { symbol: "SPY", name: "SPDR S&P 500 ETF", type: "ETF", currency: "USD" },
      { symbol: "QQQ", name: "Invesco Nasdaq-100 ETF", type: "ETF", currency: "USD" },
      { symbol: "IVV", name: "iShares Core S&P 500 ETF", type: "ETF", currency: "USD" },
      { symbol: "VOO", name: "Vanguard S&P 500 ETF", type: "ETF", currency: "USD" },
      { symbol: "VTI", name: "Vanguard Total Stock Market ETF", type: "ETF", currency: "USD" },
      { symbol: "IWM", name: "iShares Russell 2000 ETF", type: "ETF", currency: "USD" },
    ],
  },
  {
    label: "Bond & Fixed Income ETFs",
    tickers: [
      { symbol: "BND", name: "Vanguard Total Bond Market ETF", type: "ETF", currency: "USD" },
      { symbol: "AGG", name: "iShares Core US Aggregate Bond", type: "ETF", currency: "USD" },
      { symbol: "TLT", name: "iShares 20+ Year Treasury Bond", type: "ETF", currency: "USD" },
      { symbol: "HYG", name: "iShares iBoxx High Yield Corporate", type: "ETF", currency: "USD" },
      { symbol: "LQD", name: "iShares iBoxx Investment Grade", type: "ETF", currency: "USD" },
    ],
  },
  {
    label: "Commodity ETFs",
    tickers: [
      { symbol: "DBC", name: "Invesco DB Commodity Index ETF", type: "ETF", currency: "USD" },
      { symbol: "GSG", name: "iShares S&P GSCI Commodity ETF", type: "ETF", currency: "USD" },
      { symbol: "USO", name: "United States Oil Fund", type: "ETF", currency: "USD" },
      { symbol: "UNG", name: "United States Natural Gas Fund", type: "ETF", currency: "USD" },
    ],
  },
  {
    label: "Sector ETFs",
    tickers: [
      { symbol: "XLF", name: "Financial Select Sector SPDR", type: "ETF", currency: "USD" },
      { symbol: "XLE", name: "Energy Select Sector SPDR", type: "ETF", currency: "USD" },
      { symbol: "XLK", name: "Technology Select Sector SPDR", type: "ETF", currency: "USD" },
      { symbol: "XLV", name: "Health Care Select Sector SPDR", type: "ETF", currency: "USD" },
      { symbol: "XLU", name: "Utilities Select Sector SPDR", type: "ETF", currency: "USD" },
    ],
  },
];
