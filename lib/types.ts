export interface TickerConfig {
  symbol: string;
  name: string;
  type?: string;
  currency?: string;
}

export interface TickerSettings {
  tickerA: TickerConfig;
  tickerB: TickerConfig;
}

export const DEFAULT_SETTINGS: TickerSettings = {
  tickerA: { symbol: "GLD", name: "SPDR Gold Trust", type: "ETF", currency: "USD" },
  tickerB: { symbol: "VHYG", name: "Vanguard FTSE All-World ETF", type: "ETF", currency: "USD" },
};

export const SETTINGS_KEY = "tickerSettings";

export interface PriceData {
  date: string;
  priceA: number;
  priceB: number;
  changeA: number;
  changeB: number;
}

export interface MetricsData {
  symbolA: string;
  symbolB: string;
  currentPriceA: number;
  currentPriceB: number;
  return30dA: number;
  return30dB: number;
  return90dA: number;
  return90dB: number;
  volatilityA: number;
  volatilityB: number;
  correlationCoeff: number;
  ratio: number;
}

export interface NewsItem {
  title: string;
  url: string;
  timePublished: string;
  summary: string;
  sentiment: "positive" | "negative" | "neutral";
  relevanceScore: number;
}

export interface RecommendationResult {
  action: "SWAP_TO_A" | "SWAP_TO_B" | "HOLD" | "REBALANCE";
  confidence: "HIGH" | "MEDIUM" | "LOW";
  reasoning: string;
  keyFactors: string[];
  riskWarning: string;
  timestamp: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface TickerSearchResult {
  symbol: string;
  name: string;
  type: string;
  region: string;
  currency: string;
  matchScore: string;
}
