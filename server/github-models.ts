// GitHub Models API integration for AI chat responses
// Uses GitHub's free AI inference API with your GitHub token

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatCompletionResponse {
  choices: Array<{
    message: {
      content: string;
      role: string;
    };
  }>;
}

// Available models on GitHub Models (as of 2025):
// - gpt-4o: Most capable model
// - gpt-4o-mini: Fast and cost-effective
// - meta-llama-3.1-405b-instruct: Meta's Llama model
// - mistral-large-2407: Mistral's large model

export class GitHubModelsClient {
  private endpoint = "https://models.inference.ai.azure.com/chat/completions";
  private token: string;
  private model = "gpt-4o-mini"; // Fast and efficient model from GitHub Models

  // Fallback models to try if the primary model fails
  private fallbackModels = ["gpt-4o", "meta-llama-3.1-405b-instruct"];

  constructor() {
    this.token = process.env.GITHUB_TOKEN || "";
    if (!this.token) {
      console.warn(
        "⚠️  GITHUB_TOKEN not configured. AI responses will not work until token is provided.",
      );
    } else {
      console.log("✅ GitHub Models Client initialized");
      console.log("� Token present: Yes");
      console.log("🤖 Primary model:", this.model);
    }
  }

  async createChatCompletion(
    messages: ChatMessage[],
    modelToUse?: string,
  ): Promise<string> {
    if (!this.token) {
      throw new Error(
        "GitHub token not configured. Please set GITHUB_TOKEN environment variable.",
      );
    }

    const currentModel = modelToUse || this.model;
    console.log("🚀 Making request to GitHub Models API");
    console.log("📍 Endpoint:", this.endpoint);
    console.log("🤖 Using model:", currentModel);

    try {
      const requestBody = {
        model: currentModel,
        messages: messages,
        max_tokens: 1000,
        temperature: 0.7,
      };

      console.log("📦 Request body:", JSON.stringify(requestBody, null, 2));

      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      console.log("📡 Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ GitHub Models API error:", errorText);
        console.error("❌ Status:", response.status);
        console.error("❌ Status Text:", response.statusText);

        // If model not found and we have fallback models, try them
        if (
          response.status === 404 &&
          !modelToUse &&
          this.fallbackModels.length > 0
        ) {
          console.log("🔄 Trying fallback model...");
          const fallbackModel = this.fallbackModels[0];
          return await this.createChatCompletion(messages, fallbackModel);
        }

        throw new Error(
          `GitHub Models API error: ${response.status} - ${errorText}`,
        );
      }

      const data: ChatCompletionResponse = await response.json();
      console.log("✅ Successfully received response from GitHub Models");
      return (
        data.choices[0]?.message?.content ||
        "I apologize, but I couldn't generate a response."
      );
    } catch (error) {
      console.error("💥 Error calling GitHub Models:", error);

      // If it's a network error and we haven't tried fallback models yet
      if (
        !modelToUse &&
        this.fallbackModels.length > 0 &&
        error instanceof Error &&
        error.message.includes("fetch")
      ) {
        console.log("🔄 Network error, trying fallback model...");
        const fallbackModel = this.fallbackModels[0];
        return await this.createChatCompletion(messages, fallbackModel);
      }

      throw error;
    }
  }

  async chat(
    userMessage: string,
    conversationHistory: ChatMessage[] = [],
    isVoiceMode: boolean = false,
  ): Promise<string> {
    const systemMessage: ChatMessage = {
      role: "system",
      content: isVoiceMode
        ? "You are Vox Assistant, a friendly voice AI. Respond CONVERSATIONALLY for SPOKEN delivery. Use short, natural sentences. Avoid lists, bullet points, or formatting. Be warm and engaging as if speaking directly to the user in a natural conversation. Keep responses concise and easy to understand when spoken aloud."
        : "You are Vox Assistant, a helpful and friendly AI assistant. Provide clear, concise, and helpful responses. Be conversational and engaging.",
    };

    const messages: ChatMessage[] = [
      systemMessage,
      ...conversationHistory,
      { role: "user", content: userMessage },
    ];

    return await this.createChatCompletion(messages);
  }

  // Streaming version for real-time voice responses
  async *chatStream(
    userMessage: string,
    conversationHistory: ChatMessage[] = [],
    isVoiceMode: boolean = false,
  ): AsyncGenerator<string, void, unknown> {
    if (!this.token) {
      throw new Error(
        "GitHub token not configured. Please set GITHUB_TOKEN environment variable.",
      );
    }

    const systemMessage: ChatMessage = {
      role: "system",
      content: isVoiceMode
        ? "You are Vox Assistant, a friendly voice AI. Respond CONVERSATIONALLY for SPOKEN delivery. Use short, natural sentences. Avoid lists, bullet points, or formatting. Be warm and engaging as if speaking directly to the user in a natural conversation. Keep responses concise and easy to understand when spoken aloud."
        : "You are Vox Assistant, a helpful and friendly AI assistant. Provide clear, concise, and helpful responses. Be conversational and engaging.",
    };

    const messages: ChatMessage[] = [
      systemMessage,
      ...conversationHistory,
      { role: "user", content: userMessage },
    ];

    console.log("🚀 Making streaming request to GitHub Models API");
    console.log("📍 Endpoint:", this.endpoint);
    console.log("🤖 Using model:", this.model);

    const requestBody = {
      model: this.model,
      messages: messages,
      max_tokens: isVoiceMode ? 500 : 1000, // Shorter for voice mode
      temperature: 0.8,
      stream: true, // Enable streaming
    };

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          Accept: "text/event-stream",
          Authorization: `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ GitHub Models API streaming error:", errorText);
        throw new Error(
          `GitHub Models API error: ${response.status} - ${errorText}`,
        );
      }

      console.log("✅ Streaming connection established");

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Response body is not readable");
      }

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          console.log("✅ Streaming completed");
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.trim() === "" || line.trim() === "data: [DONE]") {
            continue;
          }

          if (line.startsWith("data: ")) {
            try {
              const jsonData = JSON.parse(line.slice(6));
              const content = jsonData.choices?.[0]?.delta?.content;

              if (content) {
                yield content;
              }
            } catch (parseError) {
              console.warn("⚠️ Failed to parse SSE chunk:", line);
            }
          }
        }
      }
    } catch (error) {
      console.error("💥 Error in streaming chat:", error);
      throw error;
    }
  }
}
