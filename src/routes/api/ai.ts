import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "@lovable.dev/ai-gateway";
import { createFileRoute } from "@tanstack/react-router";

import { buildPrompt } from "@/lib/ai-prompts";
import { AI_ERROR_MARK, aiRequestSchema, type AiErrorCode } from "@/lib/ai-request";

function fail(code: AiErrorCode, status: number): Response {
  return Response.json({ error: code }, { status });
}

// The app's AI tools post here and read the answer as plain text while it is written.
// Only the fixed study tasks in aiRequestSchema are accepted; prompts are built on the server.
export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return fail("failed", 400);
        }
        const parsed = aiRequestSchema.safeParse(body);
        if (!parsed.success) return fail("failed", 400);

        const { instructions, input, format } = buildPrompt(parsed.data);
        try {
          const stream = await streamResponse(
            { model: "openai/gpt-6.1-sol", instructions, input, ...(format ? { text: { format } } : {}) },
            { signal: request.signal },
          );
          const encoder = new TextEncoder();
          const text = new ReadableStream<Uint8Array>({
            async start(controller) {
              try {
                for await (const event of stream) {
                  if (event.type === "response.output_text.delta") {
                    controller.enqueue(encoder.encode(event.delta));
                  }
                }
              } catch (error) {
                if (!request.signal.aborted) {
                  console.error("AI stream failed", error);
                  controller.enqueue(encoder.encode(AI_ERROR_MARK));
                }
              }
              controller.close();
            },
          });
          return new Response(text, {
            headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
          });
        } catch (error) {
          console.error("AI request failed", error instanceof GatewayError ? error.code : error);
          if (error instanceof PaymentRequiredError) return fail("credits", 402);
          if (error instanceof RateLimitError) return fail("busy", 429);
          return fail("failed", 502);
        }
      },
    },
  },
});
