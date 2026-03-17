"use client";

import { useState, useEffect } from "react";
import clsx from "clsx";
import { FileText, Lightbulb, BarChart3, MessageSquare, Loader2 } from "lucide-react";
import SummaryTab from "./SummaryTab";
import InsightsTab from "./InsightsTab";
import DataTab from "./DataTab";
import ChatTab from "./ChatTab";

type Tab = "summary" | "insights" | "data" | "chat";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

interface StructuredData {
  chart_type: "bar" | "line";
  title: string;
  labels: string[];
  datasets: { label: string; data: number[] }[];
}

interface DocumentAnalysis {
  summary: string;
  insights: string[];
  structured_data: StructuredData | null;
  messages: Message[];
}

interface TabPanelProps {
  documentId: string;
}

const TABS: { key: Tab; label: string; icon: typeof FileText }[] = [
  { key: "summary", label: "Summary", icon: FileText },
  { key: "insights", label: "Insights", icon: Lightbulb },
  { key: "data", label: "Data", icon: BarChart3 },
  { key: "chat", label: "Chat", icon: MessageSquare },
];

export default function TabPanel({ documentId }: TabPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>("summary");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DocumentAnalysis>({
    summary: "",
    insights: [],
    structured_data: null,
    messages: [],
  });

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/documents/${documentId}`);
        if (!res.ok) throw new Error("Failed to fetch");
        const json = await res.json();
        if (!cancelled) {
          setData({
            summary: json.summary ?? "",
            insights: json.insights ?? [],
            structured_data: json.structured_data ?? null,
            messages: json.messages ?? [],
          });
        }
      } catch {
        // Keep default empty state on error
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [documentId]);

  return (
    <div className="flex h-full flex-col">
      {/* Tab buttons */}
      <div className="flex items-center gap-1 border-b border-gray-800 px-4">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={clsx(
              "flex items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-medium transition-colors",
              activeTab === key
                ? "border-cyan-500 text-cyan-400"
                : "border-transparent text-gray-500 hover:text-gray-300"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-6">
        {loading && activeTab !== "chat" ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
          </div>
        ) : (
          <>
            {activeTab === "summary" && (
              <SummaryTab summary={data.summary} loading={loading} />
            )}
            {activeTab === "insights" && (
              <InsightsTab insights={data.insights} loading={loading} />
            )}
            {activeTab === "data" && (
              <DataTab structuredData={data.structured_data} loading={loading} />
            )}
            {activeTab === "chat" && (
              <ChatTab
                documentId={documentId}
                initialMessages={data.messages}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
