"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { LogEntry, getLogs, clearLogs } from "@/lib/clientLogger";

const STATUS_STYLE: Record<string, string> = {
  ok: "bg-green-100 text-green-700",
  error: "bg-red-100 text-red-700",
  warn: "bg-yellow-100 text-yellow-700",
  zero: "bg-gray-100 text-gray-500",
};

function statusStyle(status: number): string {
  if (status === 0) return STATUS_STYLE.zero;
  if (status >= 200 && status < 300) return STATUS_STYLE.ok;
  if (status >= 400) return STATUS_STYLE.error;
  return STATUS_STYLE.warn;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function EndpointBadge({ endpoint, method }: { endpoint: string; method: string }) {
  const methodColor =
    method === "POST" ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-600";
  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className={`shrink-0 text-xs font-bold px-1.5 py-0.5 rounded ${methodColor}`}>
        {method}
      </span>
      <span className="font-mono text-sm text-gray-800 truncate">{endpoint}</span>
    </div>
  );
}

function LogRow({ entry }: { entry: LogEntry }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      {/* Summary row */}
      <button
        className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded((e) => !e)}
      >
        {/* Time */}
        <span className="shrink-0 text-xs text-gray-400 w-20">{formatTime(entry.timestamp)}</span>

        {/* Endpoint + method */}
        <div className="flex-1 min-w-0">
          <EndpointBadge endpoint={entry.endpoint} method={entry.method} />
          {entry.queryParams && (
            <p className="font-mono text-xs text-gray-400 truncate mt-0.5 pl-10">
              {entry.queryParams}
            </p>
          )}
        </div>

        {/* Status */}
        <span
          className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${statusStyle(
            entry.status
          )}`}
        >
          {entry.status === 0 ? "ERR" : entry.status}
        </span>

        {/* Duration */}
        <span className="shrink-0 text-xs text-gray-400 w-16 text-right">
          {entry.durationMs}ms
        </span>

        {/* Expand chevron */}
        <span className="shrink-0 text-gray-300 text-xs">{expanded ? "▲" : "▼"}</span>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50 px-4 py-3 space-y-3 text-xs">
          {entry.error && (
            <div>
              <p className="font-semibold text-red-600 mb-1">Error</p>
              <pre className="bg-red-50 border border-red-200 rounded p-2 text-red-700 whitespace-pre-wrap break-all">
                {entry.error}
              </pre>
            </div>
          )}

          {entry.requestBody && (
            <div>
              <p className="font-semibold text-gray-500 mb-1">Request Body</p>
              <pre className="bg-white border border-gray-200 rounded p-2 text-gray-700 overflow-auto max-h-48 whitespace-pre-wrap break-all">
                {entry.requestBody}
              </pre>
            </div>
          )}

          {entry.responsePreview && (
            <div>
              <p className="font-semibold text-gray-500 mb-1">
                Response{" "}
                <span className="font-normal text-gray-400">(first 2000 chars)</span>
              </p>
              <pre className="bg-white border border-gray-200 rounded p-2 text-gray-700 overflow-auto max-h-64 whitespace-pre-wrap break-all">
                {entry.responsePreview}
              </pre>
            </div>
          )}

          <p className="text-gray-400">
            Full timestamp: {new Date(entry.timestamp).toISOString()}
          </p>
        </div>
      )}
    </div>
  );
}

export default function LogPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [filterMethod, setFilterMethod] = useState<"ALL" | "GET" | "POST">("ALL");
  const [filterStatus, setFilterStatus] = useState<"ALL" | "OK" | "ERROR">("ALL");

  const refresh = useCallback(() => {
    setLogs(getLogs());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(refresh, 3000);
    return () => clearInterval(id);
  }, [autoRefresh, refresh]);

  const handleClear = () => {
    clearLogs();
    setLogs([]);
  };

  const filtered = logs.filter((l) => {
    if (filterMethod !== "ALL" && l.method !== filterMethod) return false;
    if (filterStatus === "OK" && !(l.status >= 200 && l.status < 300)) return false;
    if (filterStatus === "ERROR" && l.status < 400 && l.status !== 0) return false;
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <Link href="/" className="text-sm text-indigo-600 hover:text-indigo-800">
              ← Dashboard
            </Link>
            <span className="text-gray-300">|</span>
            <Link href="/settings" className="text-sm text-indigo-600 hover:text-indigo-800">
              Settings
            </Link>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">API Call Log</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Client-side log of all backend API calls. Stored in localStorage.
            {autoRefresh && <span className="text-indigo-500 ml-2">● Live (3s)</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRefresh((a) => !a)}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
              autoRefresh
                ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                : "bg-white border-gray-200 text-gray-600"
            }`}
          >
            {autoRefresh ? "Auto-refresh ON" : "Auto-refresh OFF"}
          </button>
          <button
            onClick={refresh}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 hover:border-gray-300 transition-colors"
          >
            Refresh
          </button>
          <button
            onClick={handleClear}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { label: "Total calls", value: logs.length },
          { label: "Success (2xx)", value: logs.filter((l) => l.status >= 200 && l.status < 300).length },
          { label: "Errors (4xx/5xx/0)", value: logs.filter((l) => l.status >= 400 || l.status === 0).length },
          {
            label: "Avg duration",
            value: logs.length ? `${Math.round(logs.reduce((s, l) => s + l.durationMs, 0) / logs.length)}ms` : "—",
          },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 shadow-sm px-4 py-3">
            <p className="text-xs text-gray-500 uppercase tracking-wide">{s.label}</p>
            <p className="text-xl font-bold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <span className="text-xs text-gray-500 font-medium">Filter:</span>
        <div className="flex gap-1">
          {(["ALL", "GET", "POST"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setFilterMethod(m)}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors ${
                filterMethod === m
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="flex gap-1 ml-2">
          {(["ALL", "OK", "ERROR"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors ${
                filterStatus === s
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-gray-300"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        {filtered.length !== logs.length && (
          <span className="text-xs text-gray-400 ml-auto">
            Showing {filtered.length} of {logs.length}
          </span>
        )}
      </div>

      {/* Log entries */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg font-medium">No API calls logged yet</p>
          <p className="text-sm mt-1">
            Navigate to the{" "}
            <Link href="/" className="text-indigo-500 hover:underline">
              dashboard
            </Link>{" "}
            to trigger API calls.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((entry) => (
            <LogRow key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
