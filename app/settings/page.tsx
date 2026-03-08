"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  TickerConfig,
  TickerSettings,
  TickerSearchResult,
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
} from "@/lib/types";
import { CURATED_TICKERS } from "@/lib/tickers";
import { loggedFetch } from "@/lib/clientLogger";

type Slot = "A" | "B";

function loadSettings(): TickerSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(s: TickerSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

function TickerBadge({
  ticker,
  slot,
  active,
  onAssign,
}: {
  ticker: TickerConfig;
  slot: Slot;
  active: boolean;
  onAssign: (ticker: TickerConfig, slot: Slot) => void;
}) {
  return (
    <div
      className={`flex items-center justify-between p-3 rounded-lg border text-sm transition-colors ${
        active ? "border-indigo-400 bg-indigo-50" : "border-gray-200 bg-white hover:border-gray-300"
      }`}
    >
      <div className="min-w-0 mr-3">
        <span className="font-semibold text-gray-900">{ticker.symbol}</span>
        <span className="ml-2 text-gray-500 truncate">{ticker.name}</span>
        {ticker.type && (
          <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
            {ticker.type}
          </span>
        )}
        {ticker.currency && (
          <span className="ml-1 text-xs text-gray-400">{ticker.currency}</span>
        )}
      </div>
      <div className="flex gap-1 shrink-0">
        <button
          onClick={() => onAssign(ticker, "A")}
          title="Set as Ticker A"
          className={`text-xs font-bold px-2 py-1 rounded transition-colors ${
            slot === "A" && active
              ? "bg-amber-500 text-white"
              : "bg-amber-100 text-amber-700 hover:bg-amber-200"
          }`}
        >
          A
        </button>
        <button
          onClick={() => onAssign(ticker, "B")}
          title="Set as Ticker B"
          className={`text-xs font-bold px-2 py-1 rounded transition-colors ${
            slot === "B" && active
              ? "bg-blue-500 text-white"
              : "bg-blue-100 text-blue-700 hover:bg-blue-200"
          }`}
        >
          B
        </button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<TickerSettings>(DEFAULT_SETTINGS);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<TickerSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    setSearchError(null);
    try {
      const res = await loggedFetch(`/api/search?q=${encodeURIComponent(q)}`);
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setSearchResults(json.data || []);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : "Search failed");
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(val), 500);
  };

  const assign = useCallback((ticker: TickerConfig, slot: Slot) => {
    setSettings((prev) => {
      const next = { ...prev };
      if (slot === "A") next.tickerA = ticker;
      else next.tickerB = ticker;
      return next;
    });
    setSaved(false);
  }, []);

  const handleSave = () => {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const slotForTicker = (symbol: string): Slot | null => {
    if (settings.tickerA.symbol === symbol) return "A";
    if (settings.tickerB.symbol === symbol) return "B";
    return null;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link
            href="/"
            className="text-sm text-indigo-600 hover:text-indigo-800 mb-2 inline-block"
          >
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Ticker Settings</h1>
          <p className="text-gray-500 text-sm mt-1">
            Choose two tickers to compare. Use the A / B buttons to assign each slot.
          </p>
        </div>
        <button
          onClick={handleSave}
          className={`px-5 py-2 rounded-lg font-semibold text-sm transition-colors ${
            saved
              ? "bg-green-500 text-white"
              : "bg-indigo-600 hover:bg-indigo-700 text-white"
          }`}
        >
          {saved ? "Saved!" : "Save & Apply"}
        </button>
      </div>

      {/* Current Selection */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Current Selection
        </h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border-2 border-amber-300 bg-amber-50 p-4">
            <div className="text-xs font-bold text-amber-600 uppercase tracking-wide mb-1">
              Ticker A
            </div>
            <div className="text-xl font-bold text-gray-900">{settings.tickerA.symbol}</div>
            <div className="text-sm text-gray-600">{settings.tickerA.name}</div>
            {settings.tickerA.type && (
              <div className="text-xs text-gray-400 mt-1">{settings.tickerA.type}</div>
            )}
          </div>
          <div className="rounded-lg border-2 border-blue-300 bg-blue-50 p-4">
            <div className="text-xs font-bold text-blue-600 uppercase tracking-wide mb-1">
              Ticker B
            </div>
            <div className="text-xl font-bold text-gray-900">{settings.tickerB.symbol}</div>
            <div className="text-sm text-gray-600">{settings.tickerB.name}</div>
            {settings.tickerB.type && (
              <div className="text-xs text-gray-400 mt-1">{settings.tickerB.type}</div>
            )}
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Search Tickers (Alpha Vantage)
        </h2>
        <input
          type="text"
          value={query}
          onChange={handleQueryChange}
          placeholder="Search by symbol or name (e.g. gold, SPY, iShares...)"
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 mb-3"
        />
        {searching && (
          <p className="text-sm text-gray-400 animate-pulse">Searching...</p>
        )}
        {searchError && (
          <p className="text-sm text-red-500">{searchError}</p>
        )}
        {searchResults.length > 0 && (
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {searchResults.map((r) => {
              const slot = slotForTicker(r.symbol);
              return (
                <TickerBadge
                  key={r.symbol}
                  ticker={{ symbol: r.symbol, name: r.name, type: r.type, currency: r.currency }}
                  slot={slot || "A"}
                  active={slot !== null}
                  onAssign={assign}
                />
              );
            })}
          </div>
        )}
        {!searching && query.trim().length > 0 && searchResults.length === 0 && !searchError && (
          <p className="text-sm text-gray-400">No results found.</p>
        )}
      </div>

      {/* Curated List */}
      <div className="space-y-5">
        {CURATED_TICKERS.map((group) => (
          <div
            key={group.label}
            className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"
          >
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              {group.label}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {group.tickers.map((ticker) => {
                const slot = slotForTicker(ticker.symbol);
                return (
                  <TickerBadge
                    key={ticker.symbol}
                    ticker={ticker}
                    slot={slot || "A"}
                    active={slot !== null}
                    onAssign={assign}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSave}
          className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
            saved
              ? "bg-green-500 text-white"
              : "bg-indigo-600 hover:bg-indigo-700 text-white"
          }`}
        >
          {saved ? "Saved!" : "Save & Apply"}
        </button>
      </div>
    </div>
  );
}
