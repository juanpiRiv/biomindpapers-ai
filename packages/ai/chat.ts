import OpenAI from "openai";

const SYSTEM_PROMPT = `You are an expert biotech research assistant with deep knowledge of molecular biology, genomics, proteomics, drug discovery, clinical trials, and related life science fields. You have been provided with the full text of a research document as context.

Your role:
- Answer questions about the document accurately and thoroughly
- Explain complex scientific concepts in clear language
- Highlight relevant sections of the document when answering
- If a question cannot be answered from the document, say so honestly
- Provide additional scientific context when it helps the user understand the findings
- Be precise with data, statistics, and technical terminology`;

export async function generateChatResponse(
  context: string,
  messages: Array<{ role: string; content: string }>
): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.warn(
      "[biomind/ai] OPENAI_API_KEY not set — returning fallback chat response"
    );
    const lastMessage = messages[messages.length - 1];
    return (
      `I'm currently running in demo mode without an API key. ` +
      `In production, I would analyze the document context and provide a detailed answer to your question: "${lastMessage?.content ?? ""}". ` +
      `Please set the OPENAI_API_KEY environment variable to enable full AI-powered responses.`
    );
  }

  const client = new OpenAI({ apiKey });

  try {
    const chatMessages: OpenAI.ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: `${SYSTEM_PROMPT}\n\nDocument context:\n\n${context}`,
      },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: chatMessages,
      temperature: 0.4,
      max_tokens: 2048,
    });

    const reply = completion.choices[0]?.message?.content;

    if (!reply) {
      return "I wasn't able to generate a response. Please try rephrasing your question.";
    }

    return reply;
  } catch (error) {
    console.error("[biomind/ai] generateChatResponse failed:", error);
    return "An error occurred while processing your question. Please try again later.";
  }
}
