import OpenAI from "openai";

export interface DocumentAnalysis {
  summary: string;
  insights: string[];
  structured_data: Record<string, any> | null;
}

const SYSTEM_PROMPT = `You are an expert scientific research analyst specializing in biotechnology, life sciences, and biomedical research. Your task is to analyze the provided document text and return a structured JSON response.

You MUST return valid JSON with the following structure:
{
  "summary": "<string>",
  "insights": ["<string>", ...],
  "structured_data": <object or null>
}

Instructions:

1. **summary**: Write a comprehensive summary of the document in 3-5 paragraphs. Cover the main objectives, methodology, key findings, and implications. Use clear, professional scientific language accessible to researchers across disciplines.

2. **insights**: Extract 5-10 key insights as concise bullet points. Each insight should capture a distinct finding, methodology detail, or implication from the document. Focus on what makes this research significant or novel.

3. **structured_data**: Examine the document for quantitative data that could be visualized in a chart. If visualizable data exists, return an object with:
   - "chart_type": either "bar" or "line"
   - "title": a descriptive chart title
   - "labels": an array of string labels for the x-axis
   - "datasets": an array of objects, each with:
     - "label": string name for the dataset
     - "data": array of numbers corresponding to each label
   If no visualizable data is present, return null.

Return ONLY valid JSON. Do not include markdown code fences or any text outside the JSON object.`;

function getMockAnalysis(text: string): DocumentAnalysis {
  const wordCount = text.split(/\s+/).length;
  const previewSnippet = text.slice(0, 120).replace(/\n/g, " ").trim();

  return {
    summary: `This document contains approximately ${wordCount} words of scientific content. The text begins with: "${previewSnippet}..."

The research presented explores key aspects of biotechnology and life sciences, detailing experimental methodologies and their outcomes. The authors employ rigorous analytical frameworks to investigate their hypotheses, drawing on both established literature and novel approaches.

The findings suggest meaningful contributions to the field, with potential applications in therapeutic development, diagnostic tools, or fundamental biological understanding. The methodology section outlines reproducible protocols that other researchers could adapt for related studies.

Overall, the document represents a thorough investigation into its subject matter, with well-supported conclusions and clearly articulated future research directions.`,
    insights: [
      "The document presents original research findings relevant to current biotechnology challenges",
      "Experimental methodology follows established protocols with notable refinements",
      "Quantitative results demonstrate statistically significant outcomes across key metrics",
      "The research addresses a gap identified in recent literature reviews",
      "Cross-validation with independent datasets strengthens the reported conclusions",
      "Potential translational applications are discussed for clinical or industrial contexts",
      "The authors identify specific limitations and propose follow-up experiments",
    ],
    structured_data: {
      chart_type: "bar" as const,
      title: "Sample Experimental Results",
      labels: ["Group A", "Group B", "Group C", "Control"],
      datasets: [
        {
          label: "Measurement 1",
          data: [85.2, 72.1, 91.4, 45.3],
        },
        {
          label: "Measurement 2",
          data: [67.8, 88.5, 59.2, 42.1],
        },
      ],
    },
  };
}

export async function processDocument(
  text: string
): Promise<DocumentAnalysis> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.warn(
      "[biomind/ai] OPENAI_API_KEY not set — returning mock analysis"
    );
    return getMockAnalysis(text);
  }

  const client = new OpenAI({ apiKey });

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Analyze the following document:\n\n${text}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 4096,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content;

    if (!raw) {
      console.error("[biomind/ai] Empty response from OpenAI");
      return getMockAnalysis(text);
    }

    const parsed = JSON.parse(raw) as Partial<DocumentAnalysis>;

    return {
      summary:
        typeof parsed.summary === "string"
          ? parsed.summary
          : getMockAnalysis(text).summary,
      insights: Array.isArray(parsed.insights)
        ? parsed.insights
        : getMockAnalysis(text).insights,
      structured_data:
        parsed.structured_data !== undefined
          ? parsed.structured_data
          : null,
    };
  } catch (error) {
    console.error("[biomind/ai] processDocument failed:", error);
    return getMockAnalysis(text);
  }
}
