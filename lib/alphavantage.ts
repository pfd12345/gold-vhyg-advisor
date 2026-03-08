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
  const url = `${BASE_URL}?function=TIME_SERIES_DAILY&symbol=${encodeURIComponent(symbol)}&outputsize=${outputsize}&apikey=${API_KEY}`;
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
  const returns = prices.slice(1).map((price, i) => Math.log(price / prices[i]));
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance =
    returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / returns.length;
  return Math.sqrt(variance * 252) * 100; // annualised %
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
  const xStd = Math.sqrt(xSlice.reduce((sum, xi) => sum + Math.pow(xi - xMean, 2), 0));
  const yStd = Math.sqrt(ySlice.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0));
  if (xStd === 0 || yStd === 0) return 0;
  return numerator / (xStd * yStd);
}

export async function getPriceData(
  symbolA: string,
  symbolB: string
): Promise<{ chartData: PriceData[]; metrics: MetricsData }> {
  const [dataA, dataB] = await Promise.all([
    fetchDailyPrices(symbolA),
    fetchDailyPrices(symbolB),
  ]);

  const mapA = new Map(dataA.map((d) => [d.date, d.close]));
  const mapB = new Map(dataB.map((d) => [d.date, d.close]));

  const commonDates = dataA
    .map((d) => d.date)
    .filter((date) => mapB.has(date))
    .slice(-90); // last 90 trading days

  const chartData: PriceData[] = commonDates.map((date, i) => {
    const priceA = mapA.get(date) || 0;
    const priceB = mapB.get(date) || 0;
    const prevA = i > 0 ? mapA.get(commonDates[i - 1]) || priceA : priceA;
    const prevB = i > 0 ? mapB.get(commonDates[i - 1]) || priceB : priceB;
    return {
      date,
      priceA,
      priceB,
      changeA: prevA !== 0 ? ((priceA - prevA) / prevA) * 100 : 0,
      changeB: prevB !== 0 ? ((priceB - prevB) / prevB) * 100 : 0,
    };
  });

  const pricesA = commonDates.map((d) => mapA.get(d) || 0);
  const pricesB = commonDates.map((d) => mapB.get(d) || 0);

  const latestA = pricesA[pricesA.length - 1];
  const latestB = pricesB[pricesB.length - 1];
  const a30 = pricesA[pricesA.length - 31] || pricesA[0];
  const b30 = pricesB[pricesB.length - 31] || pricesB[0];

  const metrics: MetricsData = {
    symbolA,
    symbolB,
    currentPriceA: latestA,
    currentPriceB: latestB,
    return30dA: a30 ? ((latestA - a30) / a30) * 100 : 0,
    return30dB: b30 ? ((latestB - b30) / b30) * 100 : 0,
    return90dA: pricesA[0] ? ((latestA - pricesA[0]) / pricesA[0]) * 100 : 0,
    return90dB: pricesB[0] ? ((latestB - pricesB[0]) / pricesB[0]) * 100 : 0,
    volatilityA: calculateVolatility(pricesA),
    volatilityB: calculateVolatility(pricesB),
    correlationCoeff: calculateCorrelation(pricesA, pricesB),
    ratio: latestB !== 0 ? latestA / latestB : 0,
  };

  return { chartData, metrics };
}
