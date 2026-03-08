"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import MetricsGrid from "./components/MetricsGrid";
import PriceChart from "./components/PriceChart";
import RecommendationCard from "./components/RecommendationCard";
import NewsSection from "./components/NewsSection";
import {
  PriceData,
  MetricsData,
  NewsItem,
  RecommendationResult,
  TickerSettings,
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
} from "@/lib/types";

function loadSettings(): TickerSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function Home() {
  const [settings, setSettings] = useState<TickerSettings>(DEFAULT_SETTINGS);
  const [chartData, setChartData] = useState<PriceData[]>([]);
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [loadingNews, setLoadingNews] = useState(true);
  const [loadingRec, setLoadingRec] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);

  // Load settings from localStorage on mount
  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const fetchPrices = useCallback(
    async (s: TickerSettings) => {
      setLoadingPrices(true);
      setPriceError(null);
      setRecommendation(null);
      try {
        const params = new URLSearchParams({ a: s.tickerA.symbol, b: s.tickerB.symbol });
        const res = await fetch(`/api/prices?${params}`);
        const json = await res.json();
        if (json.error) throw new Error(json.error);
        setChartData(json.data.chartData);
        setMetrics(json.data.metrics);
      } catch (err) {
        setPriceError(err instanceof Error ? err.message : "Failed to load prices");
      } finally {
        setLoadingPrices(false);
      }
    },
    []
  );

  const fetchNews = useCallback(async () => {
    setLoadingNews(true);
    try {
      const res = await fetch("/api/news");
      const json = await res.json();
      if (!json.error) setNews(json.data || []);
    } catch {
      // news is non-critical
    } finally {
      setLoadingNews(false);
    }
  }, []);

  const fetchRecommendation = useCallback(async () => {
    if (!metrics) return;
    setLoadingRec(true);
    try {
      const newsContext = news
        .slice(0, 5)
        .map((n) => `- ${n.title} (${n.sentiment})`)
        .join("\n");

      const res = await fetch("/api/recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metrics, newsContext }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setRecommendation(json.data);
    } catch (err) {
      console.error("Recommendation error:", err);
    } finally {
      setLoadingRec(false);
    }
  }, [metrics, news]);

  // Fetch whenever settings change
  useEffect(() => {
    fetchPrices(settings);
    fetchNews();
  }, [settings, fetchPrices, fetchNews]);

  const { tickerA, tickerB } = settings;

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            {tickerA.symbol} vs {tickerB.symbol} Swap Advisor
          </h1>
          <p className="text-gray-500 text-sm">
            {tickerA.name} vs {tickerB.name} — AI-powered swap recommendations.
          </p>
        </div>
        <Link
          href="/settings"
          className="shrink-0 ml-4 flex items-center gap-1.5 text-sm font-medium bg-white border border-gray-200 text-gray-700 hover:border-indigo-400 hover:text-indigo-600 px-3 py-2 rounded-lg shadow-sm transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          Settings
        </Link>
      </div>

      {priceError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <strong>Error loading prices:</strong> {priceError}
          <button
            onClick={() => fetchPrices(settings)}
            className="ml-3 underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {loadingPrices ? (
        <div className="animate-pulse space-y-4 mb-6">
          <div className="h-32 bg-gray-200 rounded-xl" />
          <div className="h-80 bg-gray-200 rounded-xl" />
        </div>
      ) : (
        metrics && (
          <>
            <div className="mb-6">
              <MetricsGrid metrics={metrics} />
            </div>
            {chartData.length > 0 && (
              <div className="mb-6">
                <PriceChart
                  data={chartData}
                  symbolA={tickerA.symbol}
                  symbolB={tickerB.symbol}
                />
              </div>
            )}
          </>
        )
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <RecommendationCard
          recommendation={recommendation}
          loading={loadingRec}
          onRefresh={fetchRecommendation}
          symbolA={tickerA.symbol}
          symbolB={tickerB.symbol}
        />
        {loadingNews ? (
          <div className="animate-pulse bg-gray-200 rounded-xl h-48" />
        ) : (
          <NewsSection news={news} />
        )}
      </div>

      <footer className="text-center text-xs text-gray-400 mt-8">
        Data provided by Alpha Vantage. Powered by Claude AI. Not financial advice.
      </footer>
    </main>
  );
}
