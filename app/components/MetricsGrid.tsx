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
  const { symbolA, symbolB } = metrics;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Market Metrics</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard
          label={`${symbolA} Price`}
          value={`$${fmt(metrics.currentPriceA)}`}
          subtitle="Current"
          positive={null}
        />
        <MetricCard
          label={`${symbolB} Price`}
          value={`$${fmt(metrics.currentPriceB)}`}
          subtitle="Current"
          positive={null}
        />
        <MetricCard
          label={`${symbolA} 30d Return`}
          value={pct(metrics.return30dA)}
          positive={metrics.return30dA >= 0}
        />
        <MetricCard
          label={`${symbolB} 30d Return`}
          value={pct(metrics.return30dB)}
          positive={metrics.return30dB >= 0}
        />
        <MetricCard
          label={`${symbolA} 90d Return`}
          value={pct(metrics.return90dA)}
          positive={metrics.return90dA >= 0}
        />
        <MetricCard
          label={`${symbolB} 90d Return`}
          value={pct(metrics.return90dB)}
          positive={metrics.return90dB >= 0}
        />
        <MetricCard
          label={`${symbolA} Volatility`}
          value={`${fmt(metrics.volatilityA)}%`}
          subtitle="Annualised"
          positive={null}
        />
        <MetricCard
          label={`${symbolB} Volatility`}
          value={`${fmt(metrics.volatilityB)}%`}
          subtitle="Annualised"
          positive={null}
        />
        <MetricCard
          label="Correlation (90d)"
          value={fmt(metrics.correlationCoeff, 4)}
          subtitle={`${symbolA} vs ${symbolB}`}
          positive={null}
        />
        <MetricCard
          label={`${symbolA}/${symbolB} Ratio`}
          value={fmt(metrics.ratio, 4)}
          subtitle="Price ratio"
          positive={null}
        />
      </div>
    </div>
  );
}
