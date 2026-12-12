import { NextRequest, NextResponse } from "next/server";
import { chatRequestSchema } from "@/lib/validators";
import { checkRateLimit } from "@/lib/rateLimit";
import { buildChatbotSystemPrompt } from "@/lib/knowledge";
import { streamLLMResponse } from "@/lib/llm";

export async function POST(request: NextRequest) {
  try {
    // 1. IP Rate Limiting
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const rateLimit = checkRateLimit(ip);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: rateLimit.reason || "Rate limit reached. Please try again later." },
        { status: 429 }
      );
    }

    // 2. Input Validation
    const body = await request.json();
    const validationResult = chatRequestSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: "Invalid request payload. Messages must be under 500 characters." },
        { status: 400 }
      );
    }

    const { message, history } = validationResult.data;

    // 3. Build knowledge-grounded system prompt & check online status
    const { systemPrompt, chatbotEnabled, data } = await buildChatbotSystemPrompt();

    if (!chatbotEnabled) {
      return NextResponse.json(
        {
          error:
            "Agnik's AI assistant is currently taking a quick break. Feel free to contact Agnik directly at paulagnik9@gmail.com!",
        },
        { status: 503 }
      );
    }

    // 4. Construct messages payload (max 10 past messages + current message)
    const formattedMessages = [
      ...history.slice(-10),
      { role: "user" as const, content: message },
    ];

    // 5. Stream response
    const stream = await streamLLMResponse({
      systemPrompt,
      messages: formattedMessages,
      maxTokens: 700,
      knowledge: data,
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    console.error("Chat route processing error:", error instanceof Error ? error.message : "Unknown");
    return NextResponse.json(
      { error: "An error occurred while connecting to the assistant. Please try again." },
      { status: 500 }
    );
  }
}
