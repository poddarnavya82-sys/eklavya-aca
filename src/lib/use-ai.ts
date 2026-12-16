import { useCallback, useRef, useState } from "react";

import { AI_ERROR_MARK, type AiErrorCode, type AiRequest } from "./ai-request";

/** Sends one request to the AI and exposes the answer as it is being written. */
export function useAiStream() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AiErrorCode | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async (payload: AiRequest): Promise<string | null> => {
    const controller = new AbortController();
    abortRef.current = controller;
    setText("");
    setError(null);
    setLoading(true);
    let full = "";
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        const code: AiErrorCode =
          response.status === 402 ? "credits" : response.status === 429 ? "busy" : "failed";
        setError(code);
        return null;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setText(full.replace(AI_ERROR_MARK, ""));
      }
      if (full.includes(AI_ERROR_MARK) || !full.trim()) {
        full = full.replace(AI_ERROR_MARK, "");
        setText(full);
        setError("failed");
        return full.trim() ? full : null;
      }
      return full;
    } catch {
      // Stopped by the student: keep what was written so far.
      if (controller.signal.aborted) return full.trim() ? full : null;
      setError("failed");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const reset = useCallback(() => {
    setText("");
    setError(null);
  }, []);

  return { text, loading, error, run, stop, reset };
}
