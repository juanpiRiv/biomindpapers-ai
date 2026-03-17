"use client";

import { Dna, FileText, LogOut } from "lucide-react";
import clsx from "clsx";

interface Document {
  id: string;
  name: string;
  file_type: string;
  created_at: string;
}

interface SidebarProps {
  documents: Document[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onSignOut: () => void;
}

const FILE_TYPE_BADGE: Record<string, { label: string; className: string }> = {
  pdf: { label: "PDF", className: "bg-red-900/60 text-red-300" },
  csv: { label: "CSV", className: "bg-green-900/60 text-green-300" },
  txt: { label: "TXT", className: "bg-blue-900/60 text-blue-300" },
  json: { label: "JSON", className: "bg-yellow-900/60 text-yellow-300" },
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function Sidebar({
  documents,
  selectedId,
  onSelect,
  onSignOut,
}: SidebarProps) {
  return (
    <aside className="flex h-full w-72 flex-col border-r border-gray-800 bg-gray-950">
      {/* Brand */}
      <div className="flex items-center gap-2.5 border-b border-gray-800 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-600 to-teal-600">
          <Dna className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight text-white">
            BioMindPapers AI
          </h1>
          <p className="text-[11px] text-gray-500">Biotech Intelligence</p>
        </div>
      </div>

      {/* Document list */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
          Documents
        </p>

        {documents.length === 0 && (
          <p className="px-2 py-6 text-center text-xs text-gray-600">
            No documents yet. Upload one to get started.
          </p>
        )}

        <ul className="flex flex-col gap-0.5">
          {documents.map((doc) => {
            const badge = FILE_TYPE_BADGE[doc.file_type] ?? {
              label: doc.file_type.toUpperCase(),
              className: "bg-gray-800 text-gray-400",
            };
            const isActive = doc.id === selectedId;

            return (
              <li key={doc.id}>
                <button
                  onClick={() => onSelect(doc.id)}
                  className={clsx(
                    "group flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-colors",
                    isActive
                      ? "bg-cyan-950/50 text-white"
                      : "text-gray-400 hover:bg-gray-900 hover:text-gray-200"
                  )}
                >
                  <FileText
                    className={clsx(
                      "h-4 w-4 shrink-0",
                      isActive ? "text-cyan-400" : "text-gray-600"
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{doc.name}</p>
                    <p className="text-[11px] text-gray-600">
                      {formatDate(doc.created_at)}
                    </p>
                  </div>
                  <span
                    className={clsx(
                      "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none",
                      badge.className
                    )}
                  >
                    {badge.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Sign out */}
      <div className="border-t border-gray-800 px-3 py-3">
        <button
          onClick={onSignOut}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-500 transition-colors hover:bg-gray-900 hover:text-gray-300"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
