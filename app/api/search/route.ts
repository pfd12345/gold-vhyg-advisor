import { NextResponse } from "next/server";
import { TickerSearchResult } from "@/lib/types";

export const dynamic = "force-dynamic";

const API_KEY = process.env.ALPHA_VANTAGE_API_KEY;

interface AlphaVantageMatch {
  "1. symbol": string;
  "2. name": string;
  "3. type": string;
  "4. region": string;
  "5. marketOpen": string;
  "6. marketClose": string;
  "7. timezone": string;
  "8. currency": string;
  "9. matchScore": string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 1) {
    return NextResponse.json({ data: [] });
  }

  try {
    const url = `https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords=${encodeURIComponent(query)}&apikey=${API_KEY}`;
    const response = await fetch(url, { next: { revalidate: 300 } });

    if (!response.ok) {
      throw new Error("Failed to search tickers");
    }

    const data = await response.json();

    if (data["Note"] || data["Information"]) {
      throw new Error("Alpha Vantage API rate limit reached");
    }

    const matches: AlphaVantageMatch[] = data.bestMatches || [];

    const results: TickerSearchResult[] = matches.map((m) => ({
      symbol: m["1. symbol"],
      name: m["2. name"],
      type: m["3. type"],
      region: m["4. region"],
      currency: m["8. currency"],
      matchScore: m["9. matchScore"],
    }));

    return NextResponse.json({ data: results });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Search failed" },
      { status: 500 }
    );
  }
}
