export interface PriceData {
  date: string;
  goldPrice: number;
  vhygPrice: number;
  goldChange: number;
  vhygChange: number;
}

export interface MetricsData {
  goldCurrentPrice: number;
  vhygCurrentPrice: number;
  gold30dReturn: number;
  vhyg30dReturn: number;
  gold90dReturn: number;
  vhyg90dReturn: number;
  goldVolatility: number;
  vhygVolatility: number;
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
  action: "SWAP_TO_GOLD" | "SWAP_TO_VHYG" | "HOLD" | "REBALANCE";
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
