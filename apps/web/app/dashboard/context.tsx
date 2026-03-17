"use client";

import { createContext, useContext } from "react";
import type { Document } from "@biomind/supabase";

export interface DashboardContextValue {
  selectedDocumentId: string | null;
  setSelectedDocumentId: (id: string | null) => void;
  documents: Document[];
  refreshDocuments: () => Promise<void>;
}

export const DashboardContext = createContext<DashboardContextValue>({
  selectedDocumentId: null,
  setSelectedDocumentId: () => {},
  documents: [],
  refreshDocuments: async () => {},
});

export function useDashboard() {
  return useContext(DashboardContext);
}
