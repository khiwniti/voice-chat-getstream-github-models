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

export class GitHubModelsClient {
  private endpoint = "https://models.inference.ai.azure.com/chat/completions";
  private token: string;
  private model = "gpt-4o-mini"; // Fast and efficient model from GitHub Models

  constructor() {
    this.token = process.env.GITHUB_TOKEN || "";
    if (!this.token) {
      console.warn("GITHUB_TOKEN not configured. AI responses will not work until token is provided.");
    }
  }

  async createChatCompletion(messages: ChatMessage[]): Promise<string> {
    if (!this.token) {
      throw new Error("GitHub token not configured. Please set GITHUB_TOKEN environment variable.");
    }

    try {
      const response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${this.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.model,
          messages: messages,
          max_tokens: 1000,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("GitHub Models API error:", errorText);
        throw new Error(`GitHub Models API error: ${response.status}`);
      }

      const data: ChatCompletionResponse = await response.json();
      return data.choices[0]?.message?.content || "I apologize, but I couldn't generate a response.";
    } catch (error) {
      console.error("Error calling GitHub Models:", error);
      throw new Error("Failed to get AI response. Please try again.");
    }
  }

  async chat(userMessage: string, conversationHistory: ChatMessage[] = []): Promise<string> {
    const systemMessage: ChatMessage = {
      role: "system",
      content: "You are Vox Assistant, a helpful and friendly AI assistant. Provide clear, concise, and helpful responses. Be conversational and engaging.",
    };

    const messages: ChatMessage[] = [
      systemMessage,
      ...conversationHistory,
      { role: "user", content: userMessage },
    ];

    return await this.createChatCompletion(messages);
  }
}
