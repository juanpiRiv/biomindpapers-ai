import { NextRequest, NextResponse } from "next/server";
import { processDocument, extractText } from "@biomind/ai";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const supabase = getSupabase();
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Determine file type from extension
    const fileName = file.name;
    const extension = fileName.split(".").pop()?.toLowerCase() ?? "";

    // Read file content
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Extract text based on file type
    let extractedText: string;

    if (extension === "pdf") {
      try {
        const pdfParse = (await import("pdf-parse")).default;
        const pdfData = await pdfParse(buffer);
        extractedText = pdfData.text;
      } catch (err) {
        console.error("[upload] pdf-parse failed, using fallback:", err);
        extractedText =
          "PDF text extraction failed. The document was uploaded but could not be parsed. " +
          "Please try re-uploading or converting the PDF to a text format.";
      }
    } else {
      const textContent = buffer.toString("utf-8");
      extractedText = extractText(textContent, extension);
    }

    // Upload original file to Supabase Storage
    const storagePath = `${Date.now()}-${fileName}`;
    const { error: storageError } = await supabase.storage
      .from("documents")
      .upload(storagePath, buffer, {
        contentType: file.type || "application/octet-stream",
      });

    if (storageError) {
      console.error("[upload] Storage upload failed:", storageError);
      return NextResponse.json(
        { error: "Failed to upload file to storage" },
        { status: 500 }
      );
    }

    // Create a row in the documents table
    const { data: document, error: docError } = await supabase
      .from("documents")
      .insert({
        name: fileName,
        file_type: extension,
        storage_path: storagePath,
        file_size: file.size,
      })
      .select()
      .single();

    if (docError) {
      console.error("[upload] Document insert failed:", docError);
      return NextResponse.json(
        { error: "Failed to save document record" },
        { status: 500 }
      );
    }

    // Process document with AI
    const analysis = await processDocument(extractedText);

    // Save analysis result
    const { data: analysisRecord, error: analysisError } = await supabase
      .from("analyses")
      .insert({
        document_id: document.id,
        summary: analysis.summary,
        insights: analysis.insights,
        structured_data: analysis.structured_data,
      })
      .select()
      .single();

    if (analysisError) {
      console.error("[upload] Analysis insert failed:", analysisError);
      return NextResponse.json(
        { error: "Failed to save analysis record" },
        { status: 500 }
      );
    }

    return NextResponse.json({ document, analysis: analysisRecord });
  } catch (error) {
    console.error("[upload] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
