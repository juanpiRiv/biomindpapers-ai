"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@biomind/supabase";
import type { Document } from "@biomind/supabase";
import { DashboardContext } from "./context";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const supabase = createBrowserClient();

  const [ready, setReady] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    null,
  );

  // Auth check
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/login");
      } else {
        setReady(true);
      }
    });
  }, [supabase, router]);

  // Fetch documents
  const refreshDocuments = useCallback(async () => {
    const { data } = await supabase
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setDocuments(data as Document[]);
  }, [supabase]);

  useEffect(() => {
    if (ready) refreshDocuments();
  }, [ready, refreshDocuments]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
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
          Loading...
        </div>
      </div>
    );
  }

  return (
    <DashboardContext.Provider
      value={{
        selectedDocumentId,
        setSelectedDocumentId,
        documents,
        refreshDocuments,
      }}
    >
      <div className="min-h-screen flex">
        {/* Sidebar */}
        <aside className="w-[250px] shrink-0 border-r border-gray-800/60 bg-gray-950 flex flex-col">
          {/* Brand */}
          <div className="px-5 py-5 border-b border-gray-800/60">
            <h2 className="text-lg font-bold gradient-text">
              BioMindPapers AI
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Research Dashboard</p>
          </div>

          {/* Documents list */}
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider px-2 mb-3">
              Documents
            </p>
            {documents.length === 0 ? (
              <p className="text-sm text-gray-600 px-2">
                No documents yet. Upload one to get started.
              </p>
            ) : (
              <ul className="space-y-1">
                {documents.map((doc) => (
                  <li key={doc.id}>
                    <button
                      onClick={() => setSelectedDocumentId(doc.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm truncate transition-colors ${
                        selectedDocumentId === doc.id
                          ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          : "text-gray-400 hover:bg-gray-800/60 hover:text-gray-200 border border-transparent"
                      }`}
                    >
                      <span className="block truncate">{doc.name}</span>
                      <span className="block text-xs text-gray-600 mt-0.5">
                        {new Date(doc.created_at).toLocaleDateString()}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Sign out */}
          <div className="px-3 py-4 border-t border-gray-800/60">
            <button
              onClick={handleSignOut}
              className="w-full px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-800/60 transition-colors text-left flex items-center gap-2"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3-3h-9m9 0l-3-3m3 3l-3 3"
                />
              </svg>
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </DashboardContext.Provider>
  );
}
