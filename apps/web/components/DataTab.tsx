"use client";

import { BarChart3, DatabaseZap } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface Dataset {
  label: string;
  data: number[];
}

interface StructuredData {
  chart_type: "bar" | "line";
  title: string;
  labels: string[];
  datasets: Dataset[];
}

interface DataTabProps {
  structuredData: StructuredData | null;
  loading: boolean;
}

const CHART_COLORS = ["#06b6d4", "#14b8a6", "#10b981", "#a855f7", "#f59e0b"];

function buildChartData(labels: string[], datasets: Dataset[]) {
  return labels.map((label, i) => {
    const point: Record<string, string | number> = { name: label };
    datasets.forEach((ds) => {
      point[ds.label] = ds.data[i] ?? 0;
    });
    return point;
  });
}

const tooltipStyle = {
  contentStyle: {
    backgroundColor: "#111827",
    border: "1px solid #1f2937",
    borderRadius: "8px",
    fontSize: "12px",
    color: "#e5e7eb",
  },
  itemStyle: { color: "#e5e7eb" },
  labelStyle: { color: "#9ca3af", marginBottom: "4px" },
};

function SkeletonChart() {
  return (
    <div className="animate-pulse space-y-4 rounded-xl border border-gray-800 bg-gray-900/60 p-6">
      <div className="h-5 w-48 rounded bg-gray-800" />
      <div className="h-64 w-full rounded-lg bg-gray-800/60" />
    </div>
  );
}

export default function DataTab({ structuredData, loading }: DataTabProps) {
  if (loading) {
    return (
      <div className="mx-auto max-w-4xl">
        <SkeletonChart />
      </div>
    );
  }

  if (!structuredData) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center justify-center rounded-xl border border-gray-800 bg-gray-900/60 py-16">
          <DatabaseZap className="mb-3 h-10 w-10 text-gray-700" />
          <p className="text-sm font-medium text-gray-500">
            No visualizable data detected
          </p>
          <p className="mt-1 text-xs text-gray-600">
            Upload a CSV or data-rich document to see charts.
          </p>
        </div>
      </div>
    );
  }

  const chartData = buildChartData(structuredData.labels, structuredData.datasets);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-xl border border-gray-800 bg-gray-900/60 p-6 shadow-lg shadow-black/20">
        <div className="mb-5 flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-teal-400" />
          <h2 className="text-base font-semibold text-white">
            {structuredData.title}
          </h2>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {structuredData.chart_type === "bar" ? (
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  axisLine={{ stroke: "#374151" }}
                  tickLine={{ stroke: "#374151" }}
                />
                <YAxis
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  axisLine={{ stroke: "#374151" }}
                  tickLine={{ stroke: "#374151" }}
                />
                <Tooltip {...tooltipStyle} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", color: "#d1d5db" }}
                />
                {structuredData.datasets.map((ds, i) => (
                  <Bar
                    key={ds.label}
                    dataKey={ds.label}
                    fill={CHART_COLORS[i % CHART_COLORS.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            ) : (
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  axisLine={{ stroke: "#374151" }}
                  tickLine={{ stroke: "#374151" }}
                />
                <YAxis
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                  axisLine={{ stroke: "#374151" }}
                  tickLine={{ stroke: "#374151" }}
                />
                <Tooltip {...tooltipStyle} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", color: "#d1d5db" }}
                />
                {structuredData.datasets.map((ds, i) => (
                  <Line
                    key={ds.label}
                    type="monotone"
                    dataKey={ds.label}
                    stroke={CHART_COLORS[i % CHART_COLORS.length]}
                    strokeWidth={2}
                    dot={{ r: 4, fill: CHART_COLORS[i % CHART_COLORS.length] }}
                    activeDot={{ r: 6 }}
                  />
                ))}
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
