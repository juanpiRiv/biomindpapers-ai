/** A user-uploaded document stored in Supabase Storage. */
export interface Document {
  id: string;
  user_id: string;
  name: string;
  file_type: string;
  storage_path: string;
  created_at: string;
}

/** AI-generated analysis of a document. */
export interface Analysis {
  id: string;
  document_id: string;
  summary: string;
  insights: string[];
  structured_data: Record<string, any> | null;
  created_at: string;
}

/** A single chat message linked to a document conversation. */
export interface Message {
  id: string;
  document_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}
