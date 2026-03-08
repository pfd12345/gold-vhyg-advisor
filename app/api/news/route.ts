import { NextResponse } from "next/server";
import { NewsItem } from "@/lib/types";

export const dynamic = "force-dynamic";
export const revalidate = 1800;

const API_KEY = process.env.ALPHA_VANTAGE_API_KEY;

interface AlphaVantageNewsItem {
  title: string;
  url: string;
  time_published: string;
  summary: string;
  overall_sentiment_label: string;
  relevance_score: string;
}

function mapSentiment(label: string): NewsItem["sentiment"] {
  const lower = label.toLowerCase();
  if (lower.includes("bullish") || lower === "positive") return "positive";
  if (lower.includes("bearish") || lower === "negative") return "negative";
  return "neutral";
}

export async function GET() {
  try {
    const topics = "gold,etf_mutual_fund";
    const url = `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&topics=${topics}&limit=10&apikey=${API_KEY}`;
    const response = await fetch(url, { next: { revalidate: 1800 } });

    if (!response.ok) {
      throw new Error("Failed to fetch news");
    }

    const data = await response.json();

    if (data["Note"] || data["Information"]) {
      throw new Error("Alpha Vantage API rate limit reached");
    }

    const feed: AlphaVantageNewsItem[] = data.feed || [];

    const news: NewsItem[] = feed.slice(0, 8).map((item) => ({
      title: item.title,
      url: item.url,
      timePublished: item.time_published,
      summary: item.summary,
      sentiment: mapSentiment(item.overall_sentiment_label),
      relevanceScore: parseFloat(item.relevance_score) || 0,
    }));

    return NextResponse.json({ data: news });
  } catch (error) {
    console.error("News API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch news" },
      { status: 500 }
    );
  }
}
