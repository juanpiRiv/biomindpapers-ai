"use client";

import { Lightbulb } from "lucide-react";

interface InsightsTabProps {
  insights: string[];
  loading: boolean;
}

function SkeletonRows() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="flex animate-pulse items-start gap-3 rounded-lg border border-gray-800 bg-gray-900/60 p-4"
        >
          <div className="h-8 w-8 shrink-0 rounded-lg bg-gray-800" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-3.5 w-full rounded bg-gray-800" />
            <div
              className="h-3.5 rounded bg-gray-800"
              style={{ width: `${60 + i * 8}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function InsightsTab({ insights, loading }: InsightsTabProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-yellow-400" />
        <h2 className="text-base font-semibold text-white">Key Insights</h2>
      </div>

      {loading ? (
        <SkeletonRows />
      ) : insights.length > 0 ? (
        <ol className="space-y-3">
          {insights.map((insight, i) => (
            <li
              key={i}
              className="flex items-start gap-3 rounded-lg border border-gray-800 bg-gray-900/60 p-4 transition-colors hover:border-gray-700"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-950/60 text-sm font-bold text-cyan-400">
                {i + 1}
              </div>
              <p className="pt-1 text-sm leading-relaxed text-gray-300">
                {insight}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="py-8 text-center text-sm text-gray-600">
          No insights available for this document.
        </p>
      )}
    </div>
  );
}
