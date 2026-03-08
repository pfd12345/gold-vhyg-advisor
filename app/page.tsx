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
import { loggedFetch } from "@/lib/clientLogger";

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

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const fetchPrices = useCallback(async (s: TickerSettings) => {
    setLoadingPrices(true);
    setPriceError(null);
    setRecommendation(null);
    try {
      const params = new URLSearchParams({ a: s.tickerA.symbol, b: s.tickerB.symbol });
      const res = await loggedFetch(`/api/prices?${params}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setChartData(json.data.chartData);
      setMetrics(json.data.metrics);
    } catch (err) {
      setPriceError(err instanceof Error ? err.message : "Failed to load prices");
    } finally {
      setLoadingPrices(false);
    }
  }, []);

  const fetchNews = useCallback(async () => {
    setLoadingNews(true);
    try {
      const res = await loggedFetch("/api/news");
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

      const res = await loggedFetch("/api/recommendation", {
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

  useEffect(() => {
    fetchPrices(settings);
    fetchNews();
  }, [settings, fetchPrices, fetchNews]);

  // --- Derive display values from the API response (metrics) as ground truth ---
  // metrics.symbolA/B reflect what was actually fetched; names are looked up from
  // settings by matching symbol so the subtitle always matches the live data.
  const activeSymbolA = metrics?.symbolA ?? settings.tickerA.symbol;
  const activeSymbolB = metrics?.symbolB ?? settings.tickerB.symbol;
  const activeNameA =
    activeSymbolA === settings.tickerA.symbol
      ? settings.tickerA.name
      : activeSymbolA === settings.tickerB.symbol
      ? settings.tickerB.name
      : activeSymbolA;
  const activeNameB =
    activeSymbolB === settings.tickerB.symbol
      ? settings.tickerB.name
      : activeSymbolB === settings.tickerA.symbol
      ? settings.tickerA.name
      : activeSymbolB;

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            {activeSymbolA} vs {activeSymbolB} Swap Advisor
          </h1>
          <p className="text-gray-500 text-sm">
            {loadingPrices ? (
              <span className="animate-pulse">Loading {settings.tickerA.symbol} vs {settings.tickerB.symbol}…</span>
            ) : (
              <>
                {activeNameA} <span className="text-gray-400">vs</span> {activeNameB}
                {" — "}AI-powered swap recommendations.
              </>
            )}
          </p>
        </div>
        <div className="shrink-0 ml-4 flex items-center gap-2">
          <Link
            href="/log"
            className="flex items-center gap-1.5 text-sm font-medium bg-white border border-gray-200 text-gray-700 hover:border-indigo-400 hover:text-indigo-600 px-3 py-2 rounded-lg shadow-sm transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Logs
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-1.5 text-sm font-medium bg-white border border-gray-200 text-gray-700 hover:border-indigo-400 hover:text-indigo-600 px-3 py-2 rounded-lg shadow-sm transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </Link>
        </div>
      </div>

      {priceError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <strong>Error loading prices:</strong> {priceError}
          <button onClick={() => fetchPrices(settings)} className="ml-3 underline hover:no-underline">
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
                <PriceChart data={chartData} symbolA={activeSymbolA} symbolB={activeSymbolB} />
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
          symbolA={activeSymbolA}
          symbolB={activeSymbolB}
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
