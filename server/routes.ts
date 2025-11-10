import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { GitHubModelsClient } from "./github-models";
import { insertMessageSchema, InsertMessageWithMetadata } from "@shared/schema";
import { z } from "zod";
import { optionalAuth, getCurrentUser } from "./auth";
import { recordVoiceMessage, recordAIRequest, recordError } from "./monitoring";
import { streamVideoService } from "./stream-video";
import { registerVoiceChatRoutes } from "./voice-chat-routes";
import elevenLabsService from "./elevenlabs-tts";
import tavilyService from "./tavily-research";

export async function registerRoutes(app: Express): Promise<Server> {
  const aiClient = new GitHubModelsClient();

  // Get all messages (with optional auth)
  app.get("/api/messages", optionalAuth, async (req, res) => {
    const user = getCurrentUser(req);
    if (user) {
      console.log(`📨 Fetching messages for user: ${user.username || user.id}`);
    }
    try {
      const messages = await storage.getMessages();
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Send a message and get AI response (with optional auth)
  app.post("/api/messages", optionalAuth, async (req, res) => {
    const user = getCurrentUser(req);
    if (user) {
      console.log(`💬 Message from user: ${user.username || user.id}`);
    }
    try {
      const validatedData = insertMessageSchema.parse(req.body);

      // Track voice/text message
      recordVoiceMessage(
        validatedData.outputMode === "voice" ? "voice" : "text",
        false,
      );

      // Store user message with mode information
      const userMessage = await storage.addMessage(validatedData);

      // Get conversation history for context (last 10 messages)
      const allMessages = await storage.getMessages();
      const recentMessages = allMessages.slice(-10);
      const conversationHistory = recentMessages.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      }));

      try {
        // Determine if this is voice mode (for AI prompt optimization)
        const isVoiceMode = validatedData.outputMode === "voice";

        // Get AI response with mode awareness
        const aiResponse = await aiClient.chat(
          validatedData.content,
          conversationHistory,
          isVoiceMode,
        );

        // Track successful AI request
        recordAIRequest(true);

        // Store AI response with matching output mode
        const assistantMessage = await storage.addMessage({
          role: "assistant",
          content: aiResponse,
          inputMode: validatedData.outputMode, // AI's input is user's output mode
          outputMode: validatedData.outputMode, // Keep same mode for response
        });

        // Return both messages
        res.json({
          userMessage,
          assistantMessage,
        });
      } catch (aiError: any) {
        // Track failed AI request
        recordAIRequest(false);
        recordError(aiError, "/api/messages", "AI_ERROR");

        // Check if it's a token configuration error
        if (aiError.message?.includes("token not configured")) {
          res.status(503).json({
            error:
              "AI service not configured. Please set up your GitHub token to enable AI responses.",
            code: "TOKEN_NOT_CONFIGURED",
          });
        } else {
          // Other AI errors
          console.error("AI processing error:", aiError);
          res.status(500).json({
            error:
              aiError.message || "Failed to get AI response. Please try again.",
            code: "AI_ERROR",
          });
        }
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        recordError(
          new Error("Validation error"),
          "/api/messages",
          "VALIDATION_ERROR",
        );
        res
          .status(400)
          .json({ error: "Invalid message format", details: error.errors });
      } else {
        recordError(error as Error, "/api/messages", "UNKNOWN_ERROR");
        console.error("Error processing message:", error);
        res.status(500).json({ error: "Failed to process message" });
      }
    }
  });

  // Clear all messages (with optional auth)
  app.delete("/api/messages", optionalAuth, async (req, res) => {
    const user = getCurrentUser(req);
    if (user) {
      console.log(`🗑️ Clearing messages for user: ${user.username || user.id}`);
    }
    try {
      await storage.clearMessages();
      res.json({ success: true });
    } catch (error) {
      console.error("Error clearing messages:", error);
      res.status(500).json({ error: "Failed to clear messages" });
    }
  });

  // Streaming endpoint for real-time voice responses (with optional auth)
  app.post("/api/messages/stream", optionalAuth, async (req, res) => {
    const user = getCurrentUser(req);
    if (user) {
      console.log(
        `🎤 Streaming message from user: ${user.username || user.id}`,
      );
    }
    try {
      const validatedData = insertMessageSchema.parse(req.body);

      // Track streaming voice message
      recordVoiceMessage("voice", true);

      // Store user message with mode information
      const userMessage = await storage.addMessage(validatedData);

      // Get conversation history for context (last 10 messages)
      const allMessages = await storage.getMessages();
      const recentMessages = allMessages.slice(-10);
      const conversationHistory = recentMessages.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      }));

      // Set up SSE headers
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders();

      try {
        // Determine if this is voice mode
        const isVoiceMode = validatedData.outputMode === "voice";

        let fullResponse = "";

        // Check if message needs web search
        let enrichedContent = validatedData.content;
        const needsSearch = tavilyService.needsWebSearch(validatedData.content);

        if (needsSearch && tavilyService.isConfigured()) {
          console.log("🔍 Message requires web search, performing research...");

          try {
            const searchQuery = tavilyService.generateSearchQuery(
              validatedData.content,
            );
            const searchResults = await tavilyService.search({
              query: searchQuery,
              searchDepth: "basic",
              maxResults: 3,
              includeAnswer: true,
            });

            // Format search results for AI context
            const researchContext = tavilyService.formatResultsForAI(
              searchResults,
              false,
            );

            // Enhance the user message with research context
            enrichedContent = `${validatedData.content}

[Research Context - Use this information to enhance your response]:
${researchContext}`;

            console.log(
              `✅ Research completed: ${searchResults.results.length} results found`,
            );
          } catch (searchError: any) {
            console.error(
              "❌ Research failed, continuing without:",
              searchError,
            );
            // Continue without research if it fails
          }
        }

        // Stream AI response with potential research enhancement
        const stream = aiClient.chatStream(
          enrichedContent,
          conversationHistory,
          isVoiceMode,
        );

        for await (const chunk of stream) {
          fullResponse += chunk;

          // Send chunk to client
          res.write(`data: ${JSON.stringify({ chunk, done: false })}\n\n`);
        }

        // Send completion signal
        res.write(`data: ${JSON.stringify({ chunk: "", done: true })}\n\n`);
        res.end();

        // Track successful AI streaming request
        recordAIRequest(true);

        // Store complete AI response with research indicator
        await storage.addMessage({
          role: "assistant",
          content: fullResponse,
          inputMode: validatedData.outputMode,
          outputMode: validatedData.outputMode,
          metadata:
            needsSearch && tavilyService.isConfigured()
              ? { usedResearch: true }
              : undefined,
        } as InsertMessageWithMetadata);

        console.log("✅ Streaming completed and message stored");
      } catch (aiError: any) {
        // Track failed streaming request
        recordAIRequest(false);
        recordError(aiError, "/api/messages/stream", "STREAMING_ERROR");

        console.error("❌ Streaming AI error:", aiError);
        res.write(
          `data: ${JSON.stringify({
            error: aiError.message || "Failed to get AI response",
            code: aiError.message?.includes("token")
              ? "TOKEN_NOT_CONFIGURED"
              : "AI_ERROR",
            done: true,
          })}\n\n`,
        );
        res.end();
      }
    } catch (error) {
      recordError(error as Error, "/api/messages/stream", "STREAMING_ERROR");
      console.error("❌ Streaming endpoint error:", error);
      if (error instanceof z.ZodError) {
        res
          .status(400)
          .json({ error: "Invalid message format", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to process streaming request" });
      }
    }
  });

  // Stream Video SDK Routes (NEW - Ultra-Low Latency Voice)

  // Generate Stream Video credentials
  app.get("/api/stream/credentials", optionalAuth, async (req, res) => {
    const user = getCurrentUser(req);
    if (user) {
      console.log(
        `🎥 Generating Stream credentials for user: ${user.username || user.id}`,
      );
    }

    try {
      if (!streamVideoService.isAvailable()) {
        return res.status(503).json({
          error:
            "Stream Video service not configured. Please set STREAM_API_KEY and STREAM_API_SECRET environment variables.",
          code: "STREAM_NOT_CONFIGURED",
        });
      }

      const credentials = await streamVideoService.generateCallCredentials(
        user?.id,
      );

      res.json(credentials);
    } catch (error) {
      console.error("Error generating Stream credentials:", error);
      recordError(
        error as Error,
        "/api/stream/credentials",
        "STREAM_CREDENTIALS_ERROR",
      );
      res.status(500).json({
        error: "Failed to generate call credentials",
        code: "STREAM_CREDENTIALS_ERROR",
      });
    }
  });

  // Connect AI agent to call
  app.post(
    "/api/stream/:callType/:callId/connect",
    optionalAuth,
    async (req, res) => {
      const user = getCurrentUser(req);
      if (user) {
        console.log(
          `🤖 Connecting AI agent for user: ${user.username || user.id}`,
        );
      }

      try {
        const { callType, callId } = req.params;

        if (!streamVideoService.isAvailable()) {
          return res.status(503).json({
            error: "Stream Video service not configured",
            code: "STREAM_NOT_CONFIGURED",
          });
        }

        await streamVideoService.connectAIAgent(callType, callId);

        res.json({
          success: true,
          message: "AI agent connected successfully",
        });
      } catch (error: any) {
        console.error("Error connecting AI agent:", error);
        recordError(
          error as Error,
          "/api/stream/connect",
          "STREAM_AGENT_ERROR",
        );

        // Check for specific error types
        if (error.message?.includes("OpenAI")) {
          return res.status(503).json({
            error:
              "OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.",
            code: "OPENAI_NOT_CONFIGURED",
          });
        }

        res.status(500).json({
          error: error.message || "Failed to connect AI agent",
          code: "STREAM_AGENT_ERROR",
        });
      }
    },
  );

  // Get call details
  app.get("/api/stream/:callType/:callId", optionalAuth, async (req, res) => {
    try {
      const { callType, callId } = req.params;

      if (!streamVideoService.isAvailable()) {
        return res.status(503).json({
          error: "Stream Video service not configured",
          code: "STREAM_NOT_CONFIGURED",
        });
      }

      const details = await streamVideoService.getCallDetails(callType, callId);

      res.json(details);
    } catch (error) {
      console.error("Error getting call details:", error);
      recordError(error as Error, "/api/stream/details", "STREAM_CALL_ERROR");
      res.status(500).json({
        error: "Failed to get call details",
        code: "STREAM_CALL_ERROR",
      });
    }
  });

  // End call
  app.post(
    "/api/stream/:callType/:callId/end",
    optionalAuth,
    async (req, res) => {
      const user = getCurrentUser(req);
      if (user) {
        console.log(`📞 Ending call for user: ${user.username || user.id}`);
      }

      try {
        const { callType, callId } = req.params;

        if (!streamVideoService.isAvailable()) {
          return res.status(503).json({
            error: "Stream Video service not configured",
            code: "STREAM_NOT_CONFIGURED",
          });
        }

        await streamVideoService.endCall(callType, callId);

        res.json({
          success: true,
          message: "Call ended successfully",
        });
      } catch (error) {
        console.error("Error ending call:", error);
        recordError(error as Error, "/api/stream/end", "STREAM_END_ERROR");
        res.status(500).json({
          error: "Failed to end call",
          code: "STREAM_END_ERROR",
        });
      }
    },
  );

  // List active calls (admin/debug endpoint)
  app.get("/api/stream/calls/active", optionalAuth, async (req, res) => {
    try {
      if (!streamVideoService.isAvailable()) {
        return res.status(503).json({
          error: "Stream Video service not configured",
          code: "STREAM_NOT_CONFIGURED",
        });
      }

      const calls = await streamVideoService.listActiveCalls();

      res.json({
        calls,
        count: calls.length,
      });
    } catch (error) {
      console.error("Error listing calls:", error);
      recordError(error as Error, "/api/stream/calls", "STREAM_LIST_ERROR");
      res.status(500).json({
        error: "Failed to list active calls",
        code: "STREAM_LIST_ERROR",
      });
    }
  });

  // ============================================================================
  // ElevenLabs TTS Routes (Premium Voice Quality)
  // ============================================================================

  // TTS Status - Browser-only mode
  app.get("/api/tts/coqui/status", async (req, res) => {
    res.json({
      available: false,
      service: "Browser TTS Only",
      message: "Using browser Speech Synthesis API - no server required",
    });
  });

  // TTS Start - Browser-only mode
  app.post("/api/tts/coqui/start", async (req, res) => {
    res.json({
      success: false,
      message:
        "Using browser Speech Synthesis API - no server startup required",
      browserTTS: true,
    });
  });

  // TTS Models - Browser-only mode
  app.get("/api/tts/coqui/models", async (req, res) => {
    res.json({
      models: [],
      message: "Using browser Speech Synthesis API - models managed by browser",
    });
  });

  // TTS Synthesis - Browser-only mode
  app.post("/api/tts/coqui/synthesize", async (req, res) => {
    res.status(400).json({
      error: "Server-side TTS disabled",
      message: "Using browser Speech Synthesis API for TTS functionality",
      browserTTS: true,
    });
  });

  // Check if ElevenLabs is configured
  app.get("/api/tts/elevenlabs/status", (req, res) => {
    const isConfigured = elevenLabsService.isConfigured();
    res.json({
      configured: isConfigured,
      service: "ElevenLabs",
      message: isConfigured
        ? "ElevenLabs TTS is ready"
        : "ElevenLabs API key not configured",
    });
  });

  // Get available ElevenLabs voices
  app.get("/api/tts/elevenlabs/voices", async (req, res) => {
    try {
      if (!elevenLabsService.isConfigured()) {
        return res.status(503).json({
          error: "ElevenLabs not configured. Please set ELEVENLABS_API_KEY.",
          code: "ELEVENLABS_NOT_CONFIGURED",
        });
      }

      const voices = await elevenLabsService.getVoices();
      res.json(voices);
    } catch (error) {
      console.error("Error fetching ElevenLabs voices:", error);
      recordError(
        error as Error,
        "/api/tts/elevenlabs/voices",
        "ELEVENLABS_VOICES_ERROR",
      );
      res.status(500).json({
        error: "Failed to fetch voices",
        code: "ELEVENLABS_VOICES_ERROR",
      });
    }
  });

  // Get ElevenLabs usage statistics
  app.get("/api/tts/elevenlabs/usage", async (req, res) => {
    try {
      if (!elevenLabsService.isConfigured()) {
        return res.status(503).json({
          error: "ElevenLabs not configured",
          code: "ELEVENLABS_NOT_CONFIGURED",
        });
      }

      const usage = await elevenLabsService.getUsage();
      res.json(usage);
    } catch (error) {
      console.error("Error fetching usage:", error);
      res.status(500).json({ error: "Failed to fetch usage statistics" });
    }
  });

  // Synthesize speech with ElevenLabs (returns audio file)
  app.post("/api/tts/elevenlabs/synthesize", async (req, res) => {
    try {
      if (!elevenLabsService.isConfigured()) {
        return res.status(503).json({
          error: "ElevenLabs not configured. Please set ELEVENLABS_API_KEY.",
          code: "ELEVENLABS_NOT_CONFIGURED",
        });
      }

      const { text, voiceId, language } = req.body;

      if (!text) {
        return res.status(400).json({ error: "Text is required" });
      }

      console.log(`🎙️ ElevenLabs TTS request: ${text.length} characters`);

      // Optimize text for TTS
      const optimizedText = elevenLabsService.optimizeText(text);

      // Synthesize speech
      const audioBuffer = await elevenLabsService.synthesize({
        text: optimizedText,
        voiceId,
        language,
      });

      // Set response headers for audio
      res.set({
        "Content-Type": "audio/mpeg",
        "Content-Length": audioBuffer.length,
        "Cache-Control": "public, max-age=3600", // Cache for 1 hour
      });

      res.send(audioBuffer);
    } catch (error: any) {
      console.error("❌ ElevenLabs TTS error:", error);
      recordError(
        error as Error,
        "/api/tts/elevenlabs/synthesize",
        "ELEVENLABS_TTS_ERROR",
      );

      res.status(500).json({
        error: error.message || "Failed to synthesize speech",
        code: "ELEVENLABS_TTS_ERROR",
      });
    }
  });

  // Stream speech synthesis (for long texts)
  app.post("/api/tts/elevenlabs/stream", async (req, res) => {
    try {
      if (!elevenLabsService.isConfigured()) {
        return res.status(503).json({
          error: "ElevenLabs not configured",
          code: "ELEVENLABS_NOT_CONFIGURED",
        });
      }

      const { text, voiceId, language } = req.body;

      if (!text) {
        return res.status(400).json({ error: "Text is required" });
      }

      console.log(
        `🎙️ ElevenLabs TTS stream request: ${text.length} characters`,
      );

      // Optimize text
      const optimizedText = elevenLabsService.optimizeText(text);

      // Get stream
      const audioStream = await elevenLabsService.synthesizeStream({
        text: optimizedText,
        voiceId,
        language,
      });

      // Set response headers
      res.set({
        "Content-Type": "audio/mpeg",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      });

      // Pipe stream to response
      audioStream.pipe(res);

      audioStream.on("error", (error) => {
        console.error("Stream error:", error);
        if (!res.headersSent) {
          res.status(500).json({ error: "Stream error" });
        }
      });
    } catch (error) {
      console.error("ElevenLabs stream error:", error);
      recordError(
        error as Error,
        "/api/tts/elevenlabs/stream",
        "ELEVENLABS_STREAM_ERROR",
      );

      if (!res.headersSent) {
        res.status(500).json({
          error: "Failed to stream speech",
          code: "ELEVENLABS_STREAM_ERROR",
        });
      }
    }
  });

  // ============================================================================
  // Tavily Research & Web Search Routes
  // ============================================================================

  // Check if Tavily is configured
  app.get("/api/research/status", (req, res) => {
    const isConfigured = tavilyService.isConfigured();
    res.json({
      configured: isConfigured,
      service: "Tavily",
    });
  });

  // Perform web search
  app.post("/api/research/search", async (req, res) => {
    try {
      if (!tavilyService.isConfigured()) {
        return res.status(503).json({
          error: "Tavily not configured. Please set TAVILY_API_KEY.",
          code: "TAVILY_NOT_CONFIGURED",
        });
      }

      const {
        query,
        searchDepth = "basic",
        maxResults = 5,
        includeImages = false,
        includeAnswer = true,
      } = req.body;

      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      console.log(`🔍 Research search: "${query}"`);

      const results = await tavilyService.search({
        query,
        searchDepth,
        maxResults,
        includeImages,
        includeAnswer,
      });

      res.json(results);
    } catch (error: any) {
      console.error("❌ Tavily search error:", error);
      recordError(
        error as Error,
        "/api/research/search",
        "TAVILY_SEARCH_ERROR",
      );
      res.status(500).json({
        error: error.message || "Search failed",
        code: "TAVILY_SEARCH_ERROR",
      });
    }
  });

  // Quick search (simple queries)
  app.post("/api/research/quick", async (req, res) => {
    try {
      if (!tavilyService.isConfigured()) {
        return res.status(503).json({
          error: "Tavily not configured",
          code: "TAVILY_NOT_CONFIGURED",
        });
      }

      const { query } = req.body;

      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      const result = await tavilyService.quickSearch(query);
      res.json(result);
    } catch (error: any) {
      console.error("Quick search error:", error);
      res.status(500).json({ error: "Quick search failed" });
    }
  });

  // Deep search (comprehensive research)
  app.post("/api/research/deep", async (req, res) => {
    try {
      if (!tavilyService.isConfigured()) {
        return res.status(503).json({
          error: "Tavily not configured",
          code: "TAVILY_NOT_CONFIGURED",
        });
      }

      const { query } = req.body;

      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      console.log(`🔍 Deep research: "${query}"`);

      const results = await tavilyService.deepSearch(query);
      res.json(results);
    } catch (error: any) {
      console.error("Deep search error:", error);
      res.status(500).json({ error: "Deep search failed" });
    }
  });

  // Get context for AI (RAG)
  app.post("/api/research/context", async (req, res) => {
    try {
      if (!tavilyService.isConfigured()) {
        return res.status(503).json({
          error: "Tavily not configured",
          code: "TAVILY_NOT_CONFIGURED",
        });
      }

      const { query, maxResults = 3 } = req.body;

      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }

      const context = await tavilyService.searchForContext(query, maxResults);
      res.json({ query, context });
    } catch (error: any) {
      console.error("Context search error:", error);
      res.status(500).json({ error: "Context search failed" });
    }
  });

  // Check if message needs web search
  app.post("/api/research/needs-search", (req, res) => {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const needsSearch = tavilyService.needsWebSearch(message);
    const searchQuery = needsSearch
      ? tavilyService.generateSearchQuery(message)
      : null;

    res.json({
      needsSearch,
      searchQuery,
      originalMessage: message,
    });
  });

  // Register voice chat routes with GitHub Models integration
  registerVoiceChatRoutes(app);

  const httpServer = createServer(app);

  return httpServer;
}
