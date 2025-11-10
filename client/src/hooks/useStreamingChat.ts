import { useState, useCallback, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface StreamingMessage {
  content: string;
  isComplete: boolean;
}

interface UseStreamingChatOptions {
  onSentenceComplete?: (sentence: string) => void;
  onComplete?: (fullMessage: string) => void;
  onError?: (error: Error) => void;
}

export function useStreamingChat(options: UseStreamingChatOptions = {}) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState<StreamingMessage>({
    content: "",
    isComplete: false,
  });
  const { toast } = useToast();
  const abortControllerRef = useRef<AbortController | null>(null);
  const sentenceBufferRef = useRef<string>("");
  const lastSentenceIndexRef = useRef<number>(0);

  // Sentence detection regex - matches . ! ? followed by space, newline, or end of string
  const isSentenceEnd = (text: string, index: number): boolean => {
    const char = text[index];
    const nextChar = text[index + 1];

    if (!['.', '!', '?'].includes(char)) {
      return false;
    }

    // Check if followed by space, newline, or is at end
    return !nextChar || nextChar === ' ' || nextChar === '\n' || nextChar === '\r';
  };

  const extractCompleteSentences = useCallback((text: string) => {
    const sentences: string[] = [];
    let currentStart = lastSentenceIndexRef.current;

    for (let i = lastSentenceIndexRef.current; i < text.length; i++) {
      if (isSentenceEnd(text, i)) {
        // Extract sentence including the punctuation
        const sentence = text.slice(currentStart, i + 1).trim();
        if (sentence.length > 0) {
          sentences.push(sentence);
        }
        currentStart = i + 1;
        lastSentenceIndexRef.current = i + 1;
      }
    }

    return sentences;
  }, []);

  const streamChat = useCallback(
    async (
      content: string,
      role: string,
      inputMode: string,
      outputMode: string,
    ) => {
      // Reset state
      setIsStreaming(true);
      setStreamingMessage({ content: "", isComplete: false });
      sentenceBufferRef.current = "";
      lastSentenceIndexRef.current = 0;

      // Create abort controller for cancellation
      abortControllerRef.current = new AbortController();

      try {
        const response = await fetch("/api/messages/stream", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content,
            role,
            inputMode,
            outputMode,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error("Response body is not readable");
        }

        const decoder = new TextDecoder();
        let buffer = "";
        let fullMessage = "";

        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            console.log("✅ Stream reading completed");
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.trim() === "" || !line.startsWith("data: ")) {
              continue;
            }

            try {
              const data = JSON.parse(line.slice(6));

              // Check for errors
              if (data.error) {
                throw new Error(data.error);
              }

              // Check if streaming is complete
              if (data.done) {
                console.log("✅ Streaming marked as complete");
                break;
              }

              // Accumulate the chunk
              if (data.chunk) {
                fullMessage += data.chunk;
                sentenceBufferRef.current += data.chunk;

                // Update streaming message state
                setStreamingMessage({
                  content: fullMessage,
                  isComplete: false,
                });

                // Extract and emit complete sentences
                const completeSentences = extractCompleteSentences(
                  sentenceBufferRef.current,
                );

                for (const sentence of completeSentences) {
                  console.log(`📢 Complete sentence detected: "${sentence}"`);
                  if (options.onSentenceComplete) {
                    options.onSentenceComplete(sentence);
                  }
                }
              }
            } catch (parseError) {
              console.warn("⚠️ Failed to parse SSE data:", line);
            }
          }
        }

        // Mark as complete
        setStreamingMessage({
          content: fullMessage,
          isComplete: true,
        });

        // Emit any remaining text as final sentence
        const remainingText = sentenceBufferRef.current.slice(
          lastSentenceIndexRef.current,
        ).trim();
        if (remainingText && options.onSentenceComplete) {
          console.log(`📢 Final text fragment: "${remainingText}"`);
          options.onSentenceComplete(remainingText);
        }

        // Call completion callback
        if (options.onComplete) {
          options.onComplete(fullMessage);
        }

        // Invalidate messages query to refresh the list
        queryClient.invalidateQueries({ queryKey: ["/api/messages"] });

        console.log(`✅ Streaming chat completed. Total length: ${fullMessage.length}`);
      } catch (error: any) {
        if (error.name === "AbortError") {
          console.log("🛑 Streaming aborted by user");
          return;
        }

        console.error("❌ Streaming error:", error);

        const errorMessage = error.message || "Failed to stream message";
        const isTokenError =
          errorMessage.includes("token") ||
          errorMessage.includes("configured");

        toast({
          title: isTokenError ? "Setup Required" : "Streaming Error",
          description: isTokenError
            ? "AI responses require a GitHub token. Please configure GITHUB_TOKEN in your environment."
            : errorMessage,
          variant: "destructive",
        });

        if (options.onError) {
          options.onError(error);
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
      }
    },
    [extractCompleteSentences, options, toast],
  );

  const cancelStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsStreaming(false);
      console.log("🛑 Streaming cancelled");
    }
  }, []);

  return {
    streamChat,
    cancelStream,
    isStreaming,
    streamingMessage,
  };
}
