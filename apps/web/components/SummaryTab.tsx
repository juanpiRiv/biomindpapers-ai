"use client";

import { FileText } from "lucide-react";

interface SummaryTabProps {
  summary: string;
  loading: boolean;
}

function SkeletonBlock() {
  return (
    <div className="animate-pulse space-y-3">
      <div className="h-4 w-3/4 rounded bg-gray-800" />
      <div className="h-4 w-full rounded bg-gray-800" />
      <div className="h-4 w-full rounded bg-gray-800" />
      <div className="h-4 w-5/6 rounded bg-gray-800" />
      <div className="mt-6 h-4 w-2/3 rounded bg-gray-800" />
      <div className="h-4 w-full rounded bg-gray-800" />
      <div className="h-4 w-4/5 rounded bg-gray-800" />
    </div>
  );
}

export default function SummaryTab({ summary, loading }: SummaryTabProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-xl border border-gray-800 bg-gray-900/60 p-6 shadow-lg shadow-black/20">
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-5 w-5 text-cyan-400" />
          <h2 className="text-base font-semibold text-white">
            Document Summary
          </h2>
        </div>

        {loading ? (
          <SkeletonBlock />
        ) : summary ? (
          <div className="prose-sm text-gray-300 leading-relaxed">
            {summary.split("\n\n").map((paragraph, i) => (
              <p key={i} className={i > 0 ? "mt-4" : ""}>
                {paragraph}
              </p>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-gray-600">
            No summary available for this document.
          </p>
        )}
      </div>
    </div>
  );
}
