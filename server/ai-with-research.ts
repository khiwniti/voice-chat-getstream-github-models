import { GitHubModelsClient } from "./github-models";
import tavilyService from "./tavily-research";

/**
 * Enhanced AI client with web research capabilities
 * Combines GitHub Models AI with Tavily web search
 */
export class AIWithResearch {
  private aiClient: GitHubModelsClient;

  constructor() {
    this.aiClient = new GitHubModelsClient();
  }

  /**
   * Generate AI response with optional web research
   */
  async chat(
    userMessage: string,
    conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
    isVoiceMode: boolean = false,
    enableResearch: boolean = true
  ): Promise<{
    response: string;
    usedResearch: boolean;
    sources?: string[];
  }> {
    let usedResearch = false;
    let sources: string[] = [];
    let enhancedHistory = [...conversationHistory];

    // Check if we should perform web research
    if (enableResearch && tavilyService.isConfigured()) {
      const needsSearch = tavilyService.needsWebSearch(userMessage);

      if (needsSearch) {
        console.log("🔍 Message needs web research - searching...");

        try {
          // Generate optimized search query
          const searchQuery = tavilyService.generateSearchQuery(userMessage);
          console.log(`   Search query: "${searchQuery}"`);

          // Perform web search
          const searchResults = await tavilyService.search({
            query: searchQuery,
            searchDepth: "basic",
            maxResults: 3,
            includeAnswer: true,
          });

          if (searchResults.results.length > 0 || searchResults.answer) {
            usedResearch = true;
            sources = searchResults.results.map((r) => r.url);

            // Format research results for AI context
            const researchContext = tavilyService.formatResultsForAI(
              searchResults,
              false // Don't include URLs in context, we'll add them separately
            );

            // Add research context as system message
            enhancedHistory.push({
              role: "user",
              content: `[Web Research Results for: "${searchQuery}"]\n\n${researchContext}\n\n[User Question]: ${userMessage}`,
            });

            console.log(
              `✅ Added ${searchResults.results.length} research results to context`
            );
          } else {
            console.log("ℹ️ No relevant research results found");
          }
        } catch (error) {
          console.error("❌ Research failed, continuing without it:", error);
          // Continue without research if it fails
        }
      } else {
        console.log("💬 Message doesn't need web research");
      }
    }

    // Get AI response with research-enhanced context
    const aiResponse = await this.aiClient.chat(
      usedResearch ? "" : userMessage, // Empty if we already added research context
      enhancedHistory,
      isVoiceMode
    );

    // Add source citations if research was used
    let finalResponse = aiResponse;
    if (usedResearch && sources.length > 0 && !isVoiceMode) {
      finalResponse += "\n\n📚 Sources:\n";
      sources.forEach((source, index) => {
        finalResponse += `${index + 1}. ${source}\n`;
      });
    }

    return {
      response: finalResponse,
      usedResearch,
      sources: usedResearch ? sources : undefined,
    };
  }

  /**
   * Chat with forced research (for explicit research requests)
   */
  async chatWithResearch(
    query: string,
    conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
    isVoiceMode: boolean = false,
    searchDepth: "basic" | "advanced" = "basic"
  ): Promise<{
    response: string;
    sources: string[];
  }> {
    if (!tavilyService.isConfigured()) {
      throw new Error("Research capability not available (Tavily not configured)");
    }

    console.log(`🔬 Performing ${searchDepth} research for: "${query}"`);

    // Perform web search
    const searchResults = await tavilyService.search({
      query,
      searchDepth,
      maxResults: searchDepth === "advanced" ? 8 : 5,
      includeImages: false,
      includeAnswer: true,
    });

    // Format research for AI
    const researchContext = tavilyService.formatResultsForAI(
      searchResults,
      false
    );

    // Create enhanced context
    const enhancedHistory = [
      ...conversationHistory,
      {
        role: "user" as const,
        content: `[Comprehensive Web Research]\n\n${researchContext}\n\nBased on this research, please answer: ${query}`,
      },
    ];

    // Get AI response
    const aiResponse = await this.aiClient.chat("", enhancedHistory, isVoiceMode);

    // Add sources
    const sources = searchResults.results.map((r) => r.url);
    let finalResponse = aiResponse;

    if (!isVoiceMode && sources.length > 0) {
      finalResponse += "\n\n📚 Sources:\n";
      sources.forEach((source, index) => {
        finalResponse += `${index + 1}. ${source}\n`;
      });
    }

    console.log(`✅ Research complete with ${sources.length} sources`);

    return {
      response: finalResponse,
      sources,
    };
  }

  /**
   * Quick fact-check using web search
   */
  async quickFact(query: string): Promise<string> {
    if (!tavilyService.isConfigured()) {
      return "Research capability not available.";
    }

    const result = await tavilyService.quickSearch(query);
    return result.answer;
  }

  /**
   * Multi-query research (for complex topics)
   */
  async multiQueryResearch(
    mainQuery: string,
    subQueries: string[],
    isVoiceMode: boolean = false
  ): Promise<{
    response: string;
    sources: string[];
  }> {
    if (!tavilyService.isConfigured()) {
      throw new Error("Research capability not available");
    }

    console.log(`🔬 Multi-query research: ${subQueries.length + 1} queries`);

    // Search all queries
    const allQueries = [mainQuery, ...subQueries];
    const { combinedContext } = await tavilyService.multiSearch(allQueries);

    // Generate comprehensive response
    const enhancedHistory = [
      {
        role: "user" as const,
        content: `[Multi-Query Research Results]\n\n${combinedContext}\n\nPlease provide a comprehensive answer synthesizing all this information for: ${mainQuery}`,
      },
    ];

    const aiResponse = await this.aiClient.chat("", enhancedHistory, isVoiceMode);

    // Extract all sources
    const sources: string[] = [];
    // Sources are embedded in the context, we'd need to parse them
    // For now, indicate multi-source research was used

    return {
      response: aiResponse + "\n\n(Based on comprehensive multi-source research)",
      sources,
    };
  }

  /**
   * Check if a message should trigger research
   */
  shouldResearch(message: string): boolean {
    return tavilyService.isConfigured() && tavilyService.needsWebSearch(message);
  }

  /**
   * Generate search query from message
   */
  extractSearchQuery(message: string): string {
    return tavilyService.generateSearchQuery(message);
  }

  /**
   * Check if research is available
   */
  isResearchAvailable(): boolean {
    return tavilyService.isConfigured();
  }
}

export default AIWithResearch;
