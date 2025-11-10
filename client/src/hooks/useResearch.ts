import { useState, useCallback } from "react";

// Search result interface
export interface ResearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

// Search response interface
export interface ResearchResponse {
  query: string;
  results: ResearchResult[];
  answer?: string;
  images?: string[];
  response_time: number;
}

// Search options
export interface SearchOptions {
  query: string;
  searchDepth?: "basic" | "advanced";
  maxResults?: number;
  includeImages?: boolean;
  includeAnswer?: boolean;
}

export function useResearch() {
  const [isSearching, setIsSearching] = useState(false);
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastResults, setLastResults] = useState<ResearchResponse | null>(null);

  // Check if research is configured
  const checkConfiguration = useCallback(async () => {
    try {
      const response = await fetch("/api/research/status");
      const data = await response.json();
      setIsConfigured(data.configured);

      if (data.configured) {
        console.log("✅ Research capability available (Tavily)");
      } else {
        console.log("⚠️ Research not configured - set TAVILY_API_KEY");
      }

      return data.configured;
    } catch (error) {
      console.error("Failed to check research status:", error);
      setIsConfigured(false);
      return false;
    }
  }, []);

  // Perform web search
  const search = useCallback(async (options: SearchOptions): Promise<ResearchResponse | null> => {
    const {
      query,
      searchDepth = "basic",
      maxResults = 5,
      includeImages = false,
      includeAnswer = true,
    } = options;

    if (!query) {
      setError("Query is required");
      return null;
    }

    setIsSearching(true);
    setError(null);

    try {
      console.log(`🔍 Searching: "${query}"`);

      const response = await fetch("/api/research/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          searchDepth,
          maxResults,
          includeImages,
          includeAnswer,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Search failed");
      }

      const results: ResearchResponse = await response.json();
      setLastResults(results);

      console.log(`✅ Found ${results.results.length} results`);

      return results;
    } catch (error: any) {
      console.error("❌ Search error:", error);
      setError(error.message || "Search failed");
      return null;
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Quick search for simple queries
  const quickSearch = useCallback(async (query: string): Promise<{ answer: string; source?: string } | null> => {
    if (!query) {
      return null;
    }

    setIsSearching(true);
    setError(null);

    try {
      const response = await fetch("/api/research/quick", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error("Quick search failed");
      }

      const result = await response.json();
      return result;
    } catch (error: any) {
      console.error("Quick search error:", error);
      setError(error.message);
      return null;
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Deep search for comprehensive research
  const deepSearch = useCallback(async (query: string): Promise<ResearchResponse | null> => {
    if (!query) {
      return null;
    }

    setIsSearching(true);
    setError(null);

    try {
      console.log(`🔬 Deep search: "${query}"`);

      const response = await fetch("/api/research/deep", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        throw new Error("Deep search failed");
      }

      const results: ResearchResponse = await response.json();
      setLastResults(results);

      console.log(`✅ Deep search found ${results.results.length} results`);

      return results;
    } catch (error: any) {
      console.error("Deep search error:", error);
      setError(error.message);
      return null;
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Get context for AI (RAG)
  const getContext = useCallback(async (query: string, maxResults: number = 3): Promise<string | null> => {
    if (!query) {
      return null;
    }

    try {
      const response = await fetch("/api/research/context", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, maxResults }),
      });

      if (!response.ok) {
        throw new Error("Context search failed");
      }

      const data = await response.json();
      return data.context;
    } catch (error: any) {
      console.error("Context search error:", error);
      return null;
    }
  }, []);

  // Check if a message needs web search
  const checkNeedsSearch = useCallback(async (message: string): Promise<{
    needsSearch: boolean;
    searchQuery: string | null;
  }> => {
    try {
      const response = await fetch("/api/research/needs-search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        return { needsSearch: false, searchQuery: null };
      }

      const data = await response.json();
      return {
        needsSearch: data.needsSearch,
        searchQuery: data.searchQuery,
      };
    } catch (error) {
      console.error("Check needs search error:", error);
      return { needsSearch: false, searchQuery: null };
    }
  }, []);

  // Clear last results
  const clearResults = useCallback(() => {
    setLastResults(null);
    setError(null);
  }, []);

  return {
    // State
    isSearching,
    isConfigured,
    error,
    lastResults,

    // Methods
    search,
    quickSearch,
    deepSearch,
    getContext,
    checkNeedsSearch,
    checkConfiguration,
    clearResults,
  };
}
