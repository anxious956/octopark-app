import { NextRequest, NextResponse } from "next/server";
import {
  OCTOPARK_SYSTEM_PROMPT,
  type OllamaChatMessage,
  type OllamaStreamChunk,
} from "@/lib/ollama";

const OLLAMA_BASE_URL = process.env.NEXT_PUBLIC_OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.NEXT_PUBLIC_OLLAMA_MODEL || "llama3.2:3b";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, model } = body as {
      messages: OllamaChatMessage[];
      model?: string;
    };

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "messages array is required" },
        { status: 400 },
      );
    }

    // Prepend system prompt
    const fullMessages: OllamaChatMessage[] = [
      { role: "system", content: OCTOPARK_SYSTEM_PROMPT },
      ...messages,
    ];

    const useModel = model || OLLAMA_MODEL;

    // Stream response from Ollama
    const ollamaRes = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: useModel,
        messages: fullMessages,
        stream: true,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          num_predict: 512,
        },
      }),
    });

    if (!ollamaRes.ok) {
      const errText = await ollamaRes.text();
      return NextResponse.json(
        { error: `Ollama error: ${errText}` },
        { status: ollamaRes.status },
      );
    }

    // Transform Ollama's NDJSON stream into SSE for the client
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        const reader = ollamaRes.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            // Keep the last potentially incomplete line
            buffer = lines.pop() || "";

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;

              try {
                const chunk: OllamaStreamChunk = JSON.parse(trimmed);
                const sseData = JSON.stringify({
                  content: chunk.message.content,
                  done: chunk.done,
                });
                controller.enqueue(encoder.encode(`data: ${sseData}\n\n`));
              } catch {
                // Skip malformed JSON lines
              }
            }
          }

          // Process remaining buffer
          if (buffer.trim()) {
            try {
              const chunk: OllamaStreamChunk = JSON.parse(buffer.trim());
              const sseData = JSON.stringify({
                content: chunk.message.content,
                done: chunk.done,
              });
              controller.enqueue(encoder.encode(`data: ${sseData}\n\n`));
            } catch {
              // Skip
            }
          }

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        } catch (err) {
          const errorData = JSON.stringify({
            error: err instanceof Error ? err.message : "Stream error",
          });
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
        } finally {
          controller.close();
          reader.releaseLock();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal server error";

    // Check if Ollama is not reachable
    if (message.includes("ECONNREFUSED") || message.includes("fetch failed")) {
      return NextResponse.json(
        {
          error:
            "Ollama baglantisi kurulamadi. Ollama'nin calistiginden emin olun: ollama serve",
        },
        { status: 503 },
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Health check for Ollama
export async function GET() {
  try {
    const res = await fetch(OLLAMA_BASE_URL, {
      signal: AbortSignal.timeout(3000),
    });

    if (res.ok) {
      // Also fetch available models
      const modelsRes = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
        signal: AbortSignal.timeout(3000),
      });
      const modelsData = modelsRes.ok ? await modelsRes.json() : { models: [] };
      const modelNames = (modelsData.models || []).map(
        (m: { name: string }) => m.name,
      );

      return NextResponse.json({
        status: "online",
        models: modelNames,
        defaultModel: OLLAMA_MODEL,
      });
    }

    return NextResponse.json({ status: "offline", models: [] }, { status: 503 });
  } catch {
    return NextResponse.json({ status: "offline", models: [] }, { status: 503 });
  }
}
