import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = getSupabase();
  try {
    const { id } = await params;

    // Fetch the document
    const { data: document, error: docError } = await supabase
      .from("documents")
      .select("*")
      .eq("id", id)
      .single();

    if (docError) {
      console.error("[documents/id] Failed to fetch document:", docError);
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      );
    }

    // Fetch the analysis
    const { data: analysis, error: analysisError } = await supabase
      .from("analyses")
      .select("*")
      .eq("document_id", id)
      .single();

    if (analysisError) {
      console.error("[documents/id] Failed to fetch analysis:", analysisError);
    }

    // Fetch messages
    const { data: messages, error: messagesError } = await supabase
      .from("messages")
      .select("*")
      .eq("document_id", id)
      .order("created_at", { ascending: true });

    if (messagesError) {
      console.error("[documents/id] Failed to fetch messages:", messagesError);
    }

    return NextResponse.json({
      document,
      analysis: analysis ?? null,
      messages: messages ?? [],
    });
  } catch (error) {
    console.error("[documents/id] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
