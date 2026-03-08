"use client";

import { MetricsData } from "@/lib/types";

interface MetricsGridProps {
  metrics: MetricsData;
}

function MetricCard({
  label,
  value,
  subtitle,
  positive,
}: {
  label: string;
  value: string;
  subtitle?: string;
  positive?: boolean | null;
}) {
  const color =
    positive === null || positive === undefined
      ? "text-gray-900"
      : positive
      ? "text-green-600"
      : "text-red-600";

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">
        {label}
      </p>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
}

export default function MetricsGrid({ metrics }: MetricsGridProps) {
  const fmt = (n: number, dec = 2) => n.toFixed(dec);
  const pct = (n: number) => `${n >= 0 ? "+" : ""}${fmt(n)}%`;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Market Metrics</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          label="Gold (GLD) Price"
          value={`$${fmt(metrics.goldCurrentPrice)}`}
          subtitle="Current"
          positive={null}
        />
        <MetricCard
          label="VHYG Price"
          value={`$${fmt(metrics.vhygCurrentPrice)}`}
          subtitle="Current"
          positive={null}
        />
        <MetricCard
          label="Gold 30d Return"
          value={pct(metrics.gold30dReturn)}
          positive={metrics.gold30dReturn >= 0}
        />
        <MetricCard
          label="VHYG 30d Return"
          value={pct(metrics.vhyg30dReturn)}
          positive={metrics.vhyg30dReturn >= 0}
        />
        <MetricCard
          label="Gold 90d Return"
          value={pct(metrics.gold90dReturn)}
          positive={metrics.gold90dReturn >= 0}
        />
        <MetricCard
          label="VHYG 90d Return"
          value={pct(metrics.vhyg90dReturn)}
          positive={metrics.vhyg90dReturn >= 0}
        />
        <MetricCard
          label="Gold Volatility"
          value={`${fmt(metrics.goldVolatility)}%`}
          subtitle="Annualised"
          positive={null}
        />
        <MetricCard
          label="VHYG Volatility"
          value={`${fmt(metrics.vhygVolatility)}%`}
          subtitle="Annualised"
          positive={null}
        />
        <MetricCard
          label="Correlation (90d)"
          value={fmt(metrics.correlationCoeff, 4)}
          subtitle="Gold vs VHYG"
          positive={null}
        />
        <MetricCard
          label="Gold/VHYG Ratio"
          value={fmt(metrics.ratio, 4)}
          subtitle="Price ratio"
          positive={null}
        />
      </div>
    </div>
  );
}
