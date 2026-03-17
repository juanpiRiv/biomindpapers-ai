import { NextRequest, NextResponse } from "next/server";
import { generateChatResponse } from "@biomind/ai";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const supabase = getSupabase();
  try {
    const { documentId, message } = await request.json();

    if (!documentId || !message) {
      return NextResponse.json(
        { error: "documentId and message are required" },
        { status: 400 }
      );
    }

    // Fetch the document's analysis to use as context
    const { data: analysis, error: analysisError } = await supabase
      .from("analyses")
      .select("summary")
      .eq("document_id", documentId)
      .single();

    if (analysisError) {
      console.error("[chat] Failed to fetch analysis:", analysisError);
      return NextResponse.json(
        { error: "Document analysis not found" },
        { status: 404 }
      );
    }

    // Fetch existing messages for this document
    const { data: existingMessages, error: messagesError } = await supabase
      .from("messages")
      .select("role, content")
      .eq("document_id", documentId)
      .order("created_at", { ascending: true });

    if (messagesError) {
      console.error("[chat] Failed to fetch messages:", messagesError);
      return NextResponse.json(
        { error: "Failed to fetch message history" },
        { status: 500 }
      );
    }

    // Save the user's message
    const { error: userMsgError } = await supabase.from("messages").insert({
      document_id: documentId,
      role: "user",
      content: message,
    });

    if (userMsgError) {
      console.error("[chat] Failed to save user message:", userMsgError);
      return NextResponse.json(
        { error: "Failed to save message" },
        { status: 500 }
      );
    }

    // Build conversation history including the new user message
    const conversationHistory = [
      ...(existingMessages ?? []),
      { role: "user", content: message },
    ];

    // Generate AI response
    const assistantContent = await generateChatResponse(
      analysis.summary,
      conversationHistory
    );

    // Save the assistant's response
    const { data: assistantMessage, error: assistantMsgError } = await supabase
      .from("messages")
      .insert({
        document_id: documentId,
        role: "assistant",
        content: assistantContent,
      })
      .select()
      .single();

    if (assistantMsgError) {
      console.error(
        "[chat] Failed to save assistant message:",
        assistantMsgError
      );
      return NextResponse.json(
        { error: "Failed to save assistant response" },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    console.error("[chat] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
