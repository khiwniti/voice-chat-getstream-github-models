import { tavily } from "@tavily/core";

// Tavily API configuration
const TAVILY_API_KEY = process.env.TAVILY_API_KEY;

// Initialize Tavily client
let tavilyClient: any = null;

if (TAVILY_API_KEY) {
  tavilyClient = tavily({ apiKey: TAVILY_API_KEY });
  console.log("✅ Tavily Research API initialized");
} else {
  console.warn("⚠️ TAVILY_API_KEY not set - research features disabled");
}

// Search result interface
export interface TavilySearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
  raw_content?: string;
}

// Search response interface
export interface TavilySearchResponse {
  query: string;
  results: TavilySearchResult[];
  answer?: string;
  images?: string[];
  response_time: number;
}

// Search options interface
export interface TavilySearchOptions {
  query: string;
  searchDepth?: "basic" | "advanced";
  maxResults?: number;
  includeImages?: boolean;
  includeAnswer?: boolean;
  includeDomains?: string[];
  excludeDomains?: string[];
}

/**
 * Check if Tavily is configured
 */
export function isTavilyConfigured(): boolean {
  return !!tavilyClient;
}

/**
 * Perform web search using Tavily
 */
export async function search(
  options: TavilySearchOptions
): Promise<TavilySearchResponse> {
  if (!tavilyClient) {
    throw new Error("Tavily API not configured. Set TAVILY_API_KEY.");
  }

  const {
    query,
    searchDepth = "basic",
    maxResults = 5,
    includeImages = false,
    includeAnswer = true,
    includeDomains = [],
    excludeDomains = [],
  } = options;

  console.log(`🔍 Tavily Search: "${query}"`);
  console.log(`   Depth: ${searchDepth}, Max Results: ${maxResults}`);

  const startTime = Date.now();

  try {
    const response = await tavilyClient.search(query, {
      search_depth: searchDepth,
      max_results: maxResults,
      include_images: includeImages,
      include_answer: includeAnswer,
      include_domains: includeDomains.length > 0 ? includeDomains : undefined,
      exclude_domains: excludeDomains.length > 0 ? excludeDomains : undefined,
    });

    const responseTime = Date.now() - startTime;

    console.log(`✅ Found ${response.results.length} results in ${responseTime}ms`);

    return {
      query,
      results: response.results || [],
      answer: response.answer,
      images: response.images || [],
      response_time: responseTime,
    };
  } catch (error: any) {
    console.error("❌ Tavily search error:", error);
    throw new Error(`Tavily search failed: ${error.message}`);
  }
}

/**
 * Search with context for RAG (Retrieval Augmented Generation)
 * Returns formatted context suitable for AI prompts
 */
export async function searchForContext(
  query: string,
  maxResults: number = 3
): Promise<string> {
  const results = await search({
    query,
    searchDepth: "basic",
    maxResults,
    includeAnswer: true,
  });

  // Format results for AI context
  let context = "";

  // Add direct answer if available
  if (results.answer) {
    context += `Direct Answer: ${results.answer}\n\n`;
  }

  // Add search results
  if (results.results.length > 0) {
    context += "Web Search Results:\n\n";
    results.results.forEach((result, index) => {
      context += `${index + 1}. ${result.title}\n`;
      context += `   Source: ${result.url}\n`;
      context += `   ${result.content}\n\n`;
    });
  }

  return context.trim();
}

/**
 * Extract key information from search results
 */
export function extractKeyInfo(results: TavilySearchResult[]): {
  sources: string[];
  keyPoints: string[];
} {
  const sources = results.map((r) => r.url);
  const keyPoints = results.map((r) => r.content.substring(0, 200) + "...");

  return { sources, keyPoints };
}

/**
 * Quick search for simple queries
 * Returns just the answer and top source
 */
export async function quickSearch(query: string): Promise<{
  answer: string;
  source?: string;
}> {
  const results = await search({
    query,
    searchDepth: "basic",
    maxResults: 1,
    includeAnswer: true,
  });

  return {
    answer: results.answer || results.results[0]?.content || "No answer found",
    source: results.results[0]?.url,
  };
}

/**
 * Deep search for complex queries
 * Returns comprehensive information
 */
export async function deepSearch(
  query: string
): Promise<TavilySearchResponse> {
  return search({
    query,
    searchDepth: "advanced",
    maxResults: 10,
    includeImages: true,
    includeAnswer: true,
  });
}

/**
 * Multi-query search
 * Useful for complex research tasks
 */
export async function multiSearch(queries: string[]): Promise<{
  results: Map<string, TavilySearchResponse>;
  combinedContext: string;
}> {
  const results = new Map<string, TavilySearchResponse>();
  let combinedContext = "";

  for (const query of queries) {
    try {
      const result = await search({
        query,
        searchDepth: "basic",
        maxResults: 3,
      });
      results.set(query, result);

      combinedContext += `\n## Query: ${query}\n`;
      if (result.answer) {
        combinedContext += `Answer: ${result.answer}\n\n`;
      }
      result.results.forEach((r) => {
        combinedContext += `- ${r.title}: ${r.content}\n`;
      });
      combinedContext += "\n";
    } catch (error) {
      console.error(`Failed to search for "${query}":`, error);
    }
  }

  return { results, combinedContext };
}

/**
 * Detect if a query needs web search
 * Returns true if query asks about current events, facts, or specific information
 */
export function needsWebSearch(message: string): boolean {
  const searchIndicators = [
    // Question words
    "what is",
    "who is",
    "when did",
    "where is",
    "how to",
    "why does",
    "tell me about",
    // Current/recent
    "today",
    "yesterday",
    "this week",
    "this month",
    "this year",
    "recent",
    "latest",
    "current",
    "now",
    "news",
    // Specific information
    "weather",
    "stock",
    "price",
    "score",
    "definition",
    "meaning",
    // Research terms
    "search",
    "find",
    "look up",
    "research",
    "information about",
    "details about",
  ];

  const lowerMessage = message.toLowerCase();
  return searchIndicators.some((indicator) =>
    lowerMessage.includes(indicator)
  );
}

/**
 * Generate search query from user message
 * Extracts the core question for better search results
 */
export function generateSearchQuery(message: string): string {
  // Remove conversational fluff
  let query = message
    .toLowerCase()
    .replace(/^(hi|hello|hey|please|can you|could you|would you)\s*/gi, "")
    .replace(/\?+$/, "")
    .replace(/\s+/g, " ")
    .trim();

  // If query starts with question words, keep it as is
  // Otherwise, try to extract the main subject
  if (
    !query.match(
      /^(what|who|when|where|why|how|is|are|does|do|can|will|should)/i
    )
  ) {
    // Remove phrases like "tell me about", "I want to know"
    query = query
      .replace(/^(tell me|i want to know|information on|details about)\s+/gi, "")
      .replace(/^about\s+/gi, "");
  }

  return query;
}

/**
 * Format search results for AI assistant
 */
export function formatResultsForAI(
  results: TavilySearchResponse,
  includeUrls: boolean = true
): string {
  let formatted = "";

  if (results.answer) {
    formatted += `Based on current web research:\n${results.answer}\n\n`;
  }

  if (results.results.length > 0) {
    formatted += "Additional information:\n\n";
    results.results.forEach((result, index) => {
      formatted += `${index + 1}. ${result.content}\n`;
      if (includeUrls) {
        formatted += `   (Source: ${result.url})\n`;
      }
      formatted += "\n";
    });
  }

  return formatted.trim();
}

/**
 * Get usage statistics
 */
export async function getUsageStats(): Promise<any> {
  if (!tavilyClient) {
    return null;
  }

  try {
    // Tavily doesn't have a direct usage endpoint in the current SDK
    // Return basic info
    return {
      configured: true,
      apiKey: TAVILY_API_KEY?.substring(0, 10) + "...",
      note: "Check Tavily dashboard for detailed usage stats",
    };
  } catch (error) {
    console.error("Failed to get usage stats:", error);
    return null;
  }
}

// Export service object
export default {
  isConfigured: isTavilyConfigured,
  search,
  searchForContext,
  quickSearch,
  deepSearch,
  multiSearch,
  needsWebSearch,
  generateSearchQuery,
  formatResultsForAI,
  extractKeyInfo,
  getUsage: getUsageStats,
};
