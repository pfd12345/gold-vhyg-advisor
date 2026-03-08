import { PriceData, MetricsData } from "./types";

const BASE_URL = "https://www.alphavantage.co/query";
const API_KEY = process.env.ALPHA_VANTAGE_API_KEY;

interface DailyTimeSeries {
  [date: string]: {
    "1. open": string;
    "2. high": string;
    "3. low": string;
    "4. close": string;
    "5. volume": string;
  };
}

async function fetchDailyPrices(
  symbol: string,
  outputsize: "compact" | "full" = "compact"
): Promise<{ date: string; close: number }[]> {
  const url = `${BASE_URL}?function=TIME_SERIES_DAILY&symbol=${symbol}&outputsize=${outputsize}&apikey=${API_KEY}`;
  const response = await fetch(url, { next: { revalidate: 3600 } });

  if (!response.ok) {
    throw new Error(`Failed to fetch prices for ${symbol}`);
  }

  const data = await response.json();

  if (data["Note"] || data["Information"]) {
    throw new Error("Alpha Vantage API rate limit reached");
  }

  const timeSeries: DailyTimeSeries = data["Time Series (Daily)"];

  if (!timeSeries) {
    throw new Error(`No time series data for ${symbol}`);
  }

  return Object.entries(timeSeries)
    .map(([date, values]) => ({
      date,
      close: parseFloat(values["4. close"]),
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

function calculateVolatility(prices: number[]): number {
  if (prices.length < 2) return 0;
  const returns = prices
    .slice(1)
    .map((price, i) => Math.log(price / prices[i]));
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance =
    returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) /
    returns.length;
  return Math.sqrt(variance * 252) * 100; // annualised volatility %
}

function calculateCorrelation(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;
  const xSlice = x.slice(-n);
  const ySlice = y.slice(-n);
  const xMean = xSlice.reduce((a, b) => a + b, 0) / n;
  const yMean = ySlice.reduce((a, b) => a + b, 0) / n;
  const numerator = xSlice.reduce(
    (sum, xi, i) => sum + (xi - xMean) * (ySlice[i] - yMean),
    0
  );
  const xStd = Math.sqrt(
    xSlice.reduce((sum, xi) => sum + Math.pow(xi - xMean, 2), 0)
  );
  const yStd = Math.sqrt(
    ySlice.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0)
  );
  if (xStd === 0 || yStd === 0) return 0;
  return numerator / (xStd * yStd);
}

export async function getPriceData(): Promise<{
  chartData: PriceData[];
  metrics: MetricsData;
}> {
  // GLD is the SPDR Gold ETF used as gold proxy; VHYG trades on LSE
  const [goldData, vhygData] = await Promise.all([
    fetchDailyPrices("GLD"),
    fetchDailyPrices("VHYG"),
  ]);

  // Align dates
  const goldMap = new Map(goldData.map((d) => [d.date, d.close]));
  const vhygMap = new Map(vhygData.map((d) => [d.close, d.close]));
  const vhygDates = new Map(vhygData.map((d) => [d.date, d.close]));

  const commonDates = goldData
    .map((d) => d.date)
    .filter((date) => vhygDates.has(date))
    .slice(-90); // last 90 trading days for chart

  const chartData: PriceData[] = commonDates.map((date, i) => {
    const goldPrice = goldMap.get(date) || 0;
    const vhygPrice = vhygDates.get(date) || 0;
    const prevGold = i > 0 ? goldMap.get(commonDates[i - 1]) || goldPrice : goldPrice;
    const prevVhyg = i > 0 ? vhygDates.get(commonDates[i - 1]) || vhygPrice : vhygPrice;
    return {
      date,
      goldPrice,
      vhygPrice,
      goldChange: prevGold !== 0 ? ((goldPrice - prevGold) / prevGold) * 100 : 0,
      vhygChange: prevVhyg !== 0 ? ((vhygPrice - prevVhyg) / prevVhyg) * 100 : 0,
    };
  });

  const goldPrices = commonDates.map((d) => goldMap.get(d) || 0);
  const vhygPrices = commonDates.map((d) => vhygDates.get(d) || 0);

  const latestGold = goldPrices[goldPrices.length - 1];
  const latestVhyg = vhygPrices[vhygPrices.length - 1];

  const gold30 = goldPrices[goldPrices.length - 31] || goldPrices[0];
  const vhyg30 = vhygPrices[vhygPrices.length - 31] || vhygPrices[0];

  const metrics: MetricsData = {
    goldCurrentPrice: latestGold,
    vhygCurrentPrice: latestVhyg,
    gold30dReturn: gold30 ? ((latestGold - gold30) / gold30) * 100 : 0,
    vhyg30dReturn: vhyg30 ? ((latestVhyg - vhyg30) / vhyg30) * 100 : 0,
    gold90dReturn: goldPrices[0] ? ((latestGold - goldPrices[0]) / goldPrices[0]) * 100 : 0,
    vhyg90dReturn: vhygPrices[0] ? ((latestVhyg - vhygPrices[0]) / vhygPrices[0]) * 100 : 0,
    goldVolatility: calculateVolatility(goldPrices),
    vhygVolatility: calculateVolatility(vhygPrices),
    correlationCoeff: calculateCorrelation(goldPrices, vhygPrices),
    ratio: latestVhyg !== 0 ? latestGold / latestVhyg : 0,
  };

  void vhygMap; // suppress unused warning
  return { chartData, metrics };
}
