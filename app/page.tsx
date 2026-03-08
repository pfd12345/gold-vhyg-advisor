"use client";

import { useState, useEffect, useCallback } from "react";
import MetricsGrid from "./components/MetricsGrid";
import PriceChart from "./components/PriceChart";
import RecommendationCard from "./components/RecommendationCard";
import NewsSection from "./components/NewsSection";
import { PriceData, MetricsData, NewsItem, RecommendationResult } from "@/lib/types";

export default function Home() {
  const [chartData, setChartData] = useState<PriceData[]>([]);
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [recommendation, setRecommendation] = useState<RecommendationResult | null>(null);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [loadingNews, setLoadingNews] = useState(true);
  const [loadingRec, setLoadingRec] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);

  const fetchPrices = useCallback(async () => {
    setLoadingPrices(true);
    setPriceError(null);
    try {
      const res = await fetch("/api/prices");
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

  useEffect(() => {
    fetchPrices();
    fetchNews();
  }, [fetchPrices, fetchNews]);

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Gold vs VHYG Swap Advisor
        </h1>
        <p className="text-gray-500">
          Real-time comparison of gold (GLD ETF) vs Vanguard FTSE All-World ETF (VHYG)
          with AI-powered swap recommendations.
        </p>
      </div>

      {priceError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <strong>Error loading prices:</strong> {priceError}
          <button
            onClick={fetchPrices}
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
                <PriceChart data={chartData} />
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
        />
        {loadingNews ? (
          <div className="animate-pulse bg-gray-200 rounded-xl h-48" />
        ) : (
          <NewsSection news={news} />
        )}
      </div>

      <footer className="text-center text-xs text-gray-400 mt-8">
        Data provided by Alpha Vantage. Powered by Claude AI. Not financial advice.
        Refresh every hour for updated data.
      </footer>
    </main>
  );
}
