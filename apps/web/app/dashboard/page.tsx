"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@biomind/supabase";
import type { Analysis, Message } from "@biomind/supabase";
import { useDashboard } from "./context";
import FileUpload from "@/components/FileUpload";
import DataTab from "@/components/DataTab";
import ChatTab from "@/components/ChatTab";

type Tab = "summary" | "insights" | "data" | "chat";

export default function DashboardPage() {
  const { selectedDocumentId, setSelectedDocumentId, documents, refreshDocuments } = useDashboard();
  const [activeTab, setActiveTab] = useState<Tab>("summary");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  const supabase = createBrowserClient();

  // Fetch analysis and messages when document changes
  useEffect(() => {
    if (!selectedDocumentId) {
      setAnalysis(null);
      setMessages([]);
      return;
    }
    setLoadingAnalysis(true);

    Promise.all([
      supabase
        .from("analyses")
        .select("*")
        .eq("document_id", selectedDocumentId)
        .single(),
      supabase
        .from("messages")
        .select("*")
        .eq("document_id", selectedDocumentId)
        .order("created_at", { ascending: true }),
    ]).then(([analysisRes, messagesRes]) => {
      setAnalysis((analysisRes.data as Analysis) ?? null);
      setMessages((messagesRes.data as Message[]) ?? []);
      setLoadingAnalysis(false);
    });
  }, [selectedDocumentId, supabase]);

  // Handle upload completion
  const handleUploadComplete = (doc: { id: string; name: string; file_type: string; created_at: string }) => {
    refreshDocuments();
    setSelectedDocumentId(doc.id);
  };

  // ─── No document selected: welcome view ───
  if (!selectedDocumentId) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-8 py-16">
        <div className="max-w-lg w-full text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-cyan-500/20 to-teal-500/20 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-cyan-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.338-2.32 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
              />
            </svg>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white mb-2">
              Welcome to BioMindPapers AI
            </h2>
            <p className="text-gray-400">
              Upload a research paper to get started. Our AI will analyze it and
              provide summaries, insights, and an interactive chat.
            </p>
          </div>

          <FileUpload onUploadComplete={handleUploadComplete} />

          {documents.length > 0 && (
            <p className="text-sm text-gray-600">
              Or select an existing document from the sidebar.
            </p>
          )}
        </div>
      </div>
    );
  }

  // ─── Document selected: tabbed interface ───
  const selectedDoc = documents.find((d) => d.id === selectedDocumentId);
  const tabs: { key: Tab; label: string }[] = [
    { key: "summary", label: "Summary" },
    { key: "insights", label: "Insights" },
    { key: "data", label: "Data" },
    { key: "chat", label: "Chat" },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-8 py-5 border-b border-gray-800/60 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white truncate">
            {selectedDoc?.name ?? "Document"}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {selectedDoc
              ? `Uploaded ${new Date(selectedDoc.created_at).toLocaleDateString()}`
              : ""}
          </p>
        </div>
        <button
          onClick={() => setSelectedDocumentId(null)}
          className="text-xs text-gray-500 hover:text-gray-300 transition-colors px-3 py-1.5 rounded-lg border border-gray-800 hover:border-gray-700"
        >
          Upload New
        </button>
      </div>

      {/* Tabs */}
      <div className="px-8 pt-4 flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/40 border border-transparent"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        {loadingAnalysis ? (
          <div className="flex items-center gap-3 text-gray-400">
            <svg
              className="w-5 h-5 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
            Loading analysis...
          </div>
        ) : !analysis ? (
          <div className="glass-panel p-8 text-center">
            <p className="text-gray-400">
              No analysis available yet. The document may still be processing.
            </p>
            <button
              onClick={() => refreshDocuments()}
              className="mt-4 px-4 py-2 rounded-lg text-sm bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
            >
              Refresh
            </button>
          </div>
        ) : (
          <>
            {/* Summary tab */}
            {activeTab === "summary" && (
              <div className="glass-panel p-6 space-y-4">
                <h3 className="text-lg font-semibold text-white">
                  AI Summary
                </h3>
                <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {analysis.summary}
                </div>
              </div>
            )}

            {/* Insights tab */}
            {activeTab === "insights" && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Key Insights
                </h3>
                {analysis.insights.length === 0 ? (
                  <p className="text-gray-500">No insights extracted.</p>
                ) : (
                  analysis.insights.map((insight, i) => (
                    <div
                      key={i}
                      className="glass-panel glow-border p-4 flex gap-3"
                    >
                      <span className="shrink-0 w-7 h-7 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center text-sm font-semibold">
                        {i + 1}
                      </span>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        {insight}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Data tab - Recharts */}
            {activeTab === "data" && (
              <DataTab
                structuredData={analysis.structured_data as any}
                loading={false}
              />
            )}

            {/* Chat tab */}
            {activeTab === "chat" && (
              <ChatTab
                documentId={selectedDocumentId}
                initialMessages={messages.map((m) => ({
                  id: m.id,
                  role: m.role as "user" | "assistant",
                  content: m.content,
                  created_at: m.created_at,
                }))}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
