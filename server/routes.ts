import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { GitHubModelsClient } from "./github-models";
import { insertMessageSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const aiClient = new GitHubModelsClient();

  // Get all messages
  app.get("/api/messages", async (_req, res) => {
    try {
      const messages = await storage.getMessages();
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Send a message and get AI response
  app.post("/api/messages", async (req, res) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      
      // Store user message
      const userMessage = await storage.addMessage(validatedData);

      // Get conversation history for context (last 10 messages)
      const allMessages = await storage.getMessages();
      const recentMessages = allMessages.slice(-10);
      const conversationHistory = recentMessages.map(msg => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      }));

      try {
        // Get AI response
        const aiResponse = await aiClient.chat(validatedData.content, conversationHistory);

        // Store AI response
        const assistantMessage = await storage.addMessage({
          role: "assistant",
          content: aiResponse,
        });

        // Return both messages
        res.json({
          userMessage,
          assistantMessage,
        });
      } catch (aiError: any) {
        // Check if it's a token configuration error
        if (aiError.message?.includes("token not configured")) {
          res.status(503).json({ 
            error: "AI service not configured. Please set up your GitHub token to enable AI responses.",
            code: "TOKEN_NOT_CONFIGURED"
          });
        } else {
          // Other AI errors
          console.error("AI processing error:", aiError);
          res.status(500).json({ 
            error: aiError.message || "Failed to get AI response. Please try again.",
            code: "AI_ERROR"
          });
        }
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid message format", details: error.errors });
      } else {
        console.error("Error processing message:", error);
        res.status(500).json({ error: "Failed to process message" });
      }
    }
  });

  // Clear all messages
  app.delete("/api/messages", async (_req, res) => {
    try {
      await storage.clearMessages();
      res.json({ success: true });
    } catch (error) {
      console.error("Error clearing messages:", error);
      res.status(500).json({ error: "Failed to clear messages" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
