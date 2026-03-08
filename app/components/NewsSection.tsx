"use client";

import { NewsItem } from "@/lib/types";

interface NewsSectionProps {
  news: NewsItem[];
}

const SENTIMENT_CONFIG = {
  positive: { label: "Positive", classes: "bg-green-100 text-green-700" },
  negative: { label: "Negative", classes: "bg-red-100 text-red-700" },
  neutral: { label: "Neutral", classes: "bg-gray-100 text-gray-600" },
};

function formatPublished(timeStr: string): string {
  // Alpha Vantage format: 20240101T120000
  if (timeStr.length === 15) {
    const year = timeStr.slice(0, 4);
    const month = timeStr.slice(4, 6);
    const day = timeStr.slice(6, 8);
    const hour = timeStr.slice(9, 11);
    const min = timeStr.slice(11, 13);
    return new Date(`${year}-${month}-${day}T${hour}:${min}`).toLocaleDateString("en-GB", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return timeStr;
}

export default function NewsSection({ news }: NewsSectionProps) {
  if (!news.length) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Market News</h2>
        <p className="text-gray-400 text-sm">No recent news available.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Market News</h2>
      <div className="space-y-4">
        {news.map((item, i) => {
          const sentiment = SENTIMENT_CONFIG[item.sentiment];
          return (
            <div key={i} className="border-b border-gray-50 pb-4 last:border-0 last:pb-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-gray-800 hover:text-indigo-600 leading-snug"
                >
                  {item.title}
                </a>
                <span
                  className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${sentiment.classes}`}
                >
                  {sentiment.label}
                </span>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2 mb-1">{item.summary}</p>
              <p className="text-xs text-gray-400">{formatPublished(item.timePublished)}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
