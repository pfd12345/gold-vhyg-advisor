"use client";

import { RecommendationResult } from "@/lib/types";

interface RecommendationCardProps {
  recommendation: RecommendationResult | null;
  loading: boolean;
  onRefresh: () => void;
  symbolA: string;
  symbolB: string;
}

const CONFIDENCE_COLORS = {
  HIGH: "text-green-700 bg-green-100",
  MEDIUM: "text-yellow-700 bg-yellow-100",
  LOW: "text-red-700 bg-red-100",
};

const ACTION_STYLE = {
  SWAP_TO_A: { bg: "bg-amber-50", border: "border-amber-400", badge: "bg-amber-100 text-amber-800", icon: "⇄" },
  SWAP_TO_B: { bg: "bg-blue-50", border: "border-blue-400", badge: "bg-blue-100 text-blue-800", icon: "⇄" },
  HOLD: { bg: "bg-green-50", border: "border-green-400", badge: "bg-green-100 text-green-800", icon: "✋" },
  REBALANCE: { bg: "bg-purple-50", border: "border-purple-400", badge: "bg-purple-100 text-purple-800", icon: "⚖️" },
};

export default function RecommendationCard({
  recommendation,
  loading,
  onRefresh,
  symbolA,
  symbolB,
}: RecommendationCardProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 animate-pulse">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
        <div className="h-4 bg-gray-200 rounded w-full mb-2" />
        <div className="h-4 bg-gray-200 rounded w-3/4" />
      </div>
    );
  }

  if (!recommendation) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">AI Recommendation</h2>
        <p className="text-gray-500 text-sm mb-4">
          Get an AI-powered swap recommendation based on current {symbolA} vs {symbolB} market data.
        </p>
        <button
          onClick={onRefresh}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm"
        >
          Get Recommendation
        </button>
      </div>
    );
  }

  const style = ACTION_STYLE[recommendation.action];
  const actionLabel =
    recommendation.action === "SWAP_TO_A"
      ? `Swap to ${symbolA}`
      : recommendation.action === "SWAP_TO_B"
      ? `Swap to ${symbolB}`
      : recommendation.action === "HOLD"
      ? "Hold Position"
      : "Rebalance";

  return (
    <div className={`rounded-xl p-6 shadow-sm border-2 ${style.bg} ${style.border}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">AI Recommendation</h2>
        <button
          onClick={onRefresh}
          className="text-xs text-gray-500 hover:text-gray-700 underline"
        >
          Refresh
        </button>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">{style.icon}</span>
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${style.badge}`}>
            {actionLabel}
          </span>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              CONFIDENCE_COLORS[recommendation.confidence]
            }`}
          >
            {recommendation.confidence} Confidence
          </span>
        </div>
      </div>

      <p className="text-sm text-gray-700 mb-4 leading-relaxed">{recommendation.reasoning}</p>

      <div className="mb-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Key Factors
        </p>
        <ul className="space-y-1">
          {recommendation.keyFactors.map((factor, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
              <span className="text-indigo-500 mt-0.5">•</span>
              {factor}
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <p className="text-xs text-yellow-800">
          <span className="font-semibold">Risk Warning: </span>
          {recommendation.riskWarning}
        </p>
      </div>

      <p className="text-xs text-gray-400 mt-3">
        Generated {new Date(recommendation.timestamp).toLocaleString()}
      </p>
    </div>
  );
}
