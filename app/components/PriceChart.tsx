"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { PriceData } from "@/lib/types";

interface PriceChartProps {
  data: PriceData[];
  symbolA: string;
  symbolB: string;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
}

export default function PriceChart({ data, symbolA, symbolB }: PriceChartProps) {
  const firstA = data[0]?.priceA || 1;
  const firstB = data[0]?.priceB || 1;

  const normalised = data.map((d) => ({
    date: formatDate(d.date),
    [symbolA]: parseFloat(((d.priceA / firstA) * 100).toFixed(2)),
    [symbolB]: parseFloat(((d.priceB / firstB) * 100).toFixed(2)),
  }));

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Relative Performance (Indexed to 100)
      </h2>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={normalised} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11 }}
            interval={Math.floor(normalised.length / 8)}
          />
          <YAxis
            tick={{ fontSize: 11 }}
            domain={["auto", "auto"]}
            tickFormatter={(v) => `${v}`}
          />
          <Tooltip
            formatter={(value: number, name: string) => [`${value.toFixed(2)}`, name]}
            labelStyle={{ fontWeight: "bold" }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey={symbolA}
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey={symbolB}
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
