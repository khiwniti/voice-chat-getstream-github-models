import { Express, Request, Response, NextFunction } from "express";

// Metrics storage
interface Metrics {
  requests: {
    total: number;
    byMethod: Record<string, number>;
    byRoute: Record<string, number>;
    byStatus: Record<string, number>;
  };
  responseTime: {
    total: number;
    count: number;
    avg: number;
    min: number;
    max: number;
    p50: number;
    p95: number;
    p99: number;
  };
  voice: {
    totalMessages: number;
    voiceMessages: number;
    textMessages: number;
    streamingRequests: number;
    pipecatSessions: number;
    averageLatency: number;
  };
  errors: {
    total: number;
    byType: Record<string, number>;
    last10: Array<{
      timestamp: Date;
      message: string;
      stack?: string;
      route?: string;
    }>;
  };
  ai: {
    totalRequests: number;
    successfulResponses: number;
    failedResponses: number;
    averageTokens: number;
    totalTokens: number;
  };
  system: {
    uptime: number;
    startTime: Date;
    memoryUsage: NodeJS.MemoryUsage;
    cpuUsage: NodeJS.CpuUsage;
  };
}

// Initialize metrics
const metrics: Metrics = {
  requests: {
    total: 0,
    byMethod: {},
    byRoute: {},
    byStatus: {},
  },
  responseTime: {
    total: 0,
    count: 0,
    avg: 0,
    min: Infinity,
    max: 0,
    p50: 0,
    p95: 0,
    p99: 0,
  },
  voice: {
    totalMessages: 0,
    voiceMessages: 0,
    textMessages: 0,
    streamingRequests: 0,
    pipecatSessions: 0,
    averageLatency: 0,
  },
  errors: {
    total: 0,
    byType: {},
    last10: [],
  },
  ai: {
    totalRequests: 0,
    successfulResponses: 0,
    failedResponses: 0,
    averageTokens: 0,
    totalTokens: 0,
  },
  system: {
    uptime: 0,
    startTime: new Date(),
    memoryUsage: process.memoryUsage(),
    cpuUsage: process.cpuUsage(),
  },
};

// Response time history for percentile calculation
const responseTimeHistory: number[] = [];
const MAX_HISTORY_SIZE = 1000;

// Track response times
function recordResponseTime(duration: number) {
  metrics.responseTime.total += duration;
  metrics.responseTime.count++;
  metrics.responseTime.avg =
    metrics.responseTime.total / metrics.responseTime.count;
  metrics.responseTime.min = Math.min(metrics.responseTime.min, duration);
  metrics.responseTime.max = Math.max(metrics.responseTime.max, duration);

  // Store in history for percentile calculation
  responseTimeHistory.push(duration);
  if (responseTimeHistory.length > MAX_HISTORY_SIZE) {
    responseTimeHistory.shift();
  }

  // Calculate percentiles
  if (responseTimeHistory.length > 0) {
    const sorted = [...responseTimeHistory].sort((a, b) => a - b);
    metrics.responseTime.p50 = sorted[Math.floor(sorted.length * 0.5)] || 0;
    metrics.responseTime.p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
    metrics.responseTime.p99 = sorted[Math.floor(sorted.length * 0.99)] || 0;
  }
}

// Track request
function recordRequest(method: string, route: string, status: number) {
  metrics.requests.total++;
  metrics.requests.byMethod[method] =
    (metrics.requests.byMethod[method] || 0) + 1;
  metrics.requests.byRoute[route] = (metrics.requests.byRoute[route] || 0) + 1;
  metrics.requests.byStatus[status] =
    (metrics.requests.byStatus[status] || 0) + 1;
}

// Track voice message
export function recordVoiceMessage(
  mode: "voice" | "text",
  isStreaming: boolean = false,
) {
  metrics.voice.totalMessages++;
  if (mode === "voice") {
    metrics.voice.voiceMessages++;
  } else {
    metrics.voice.textMessages++;
  }
  if (isStreaming) {
    metrics.voice.streamingRequests++;
  }
}

// Track Pipecat session
export function recordPipecatSession() {
  metrics.voice.pipecatSessions++;
}

// Track voice latency
export function recordVoiceLatency(latency: number) {
  const currentAvg = metrics.voice.averageLatency;
  const currentCount = metrics.voice.voiceMessages;
  metrics.voice.averageLatency =
    (currentAvg * (currentCount - 1) + latency) / currentCount;
}

// Track error
export function recordError(
  error: Error,
  route?: string,
  type: string = "UNKNOWN",
) {
  metrics.errors.total++;
  metrics.errors.byType[type] = (metrics.errors.byType[type] || 0) + 1;

  metrics.errors.last10.unshift({
    timestamp: new Date(),
    message: error.message,
    stack: error.stack,
    route,
  });

  if (metrics.errors.last10.length > 10) {
    metrics.errors.last10 = metrics.errors.last10.slice(0, 10);
  }

  console.error(`❌ [ERROR] ${type} at ${route || "unknown"}:`, error.message);
}

// Track AI request
export function recordAIRequest(success: boolean, tokens?: number) {
  metrics.ai.totalRequests++;
  if (success) {
    metrics.ai.successfulResponses++;
    if (tokens) {
      metrics.ai.totalTokens += tokens;
      metrics.ai.averageTokens =
        metrics.ai.totalTokens / metrics.ai.successfulResponses;
    }
  } else {
    metrics.ai.failedResponses++;
  }
}

// Update system metrics
function updateSystemMetrics() {
  metrics.system.uptime = process.uptime();
  metrics.system.memoryUsage = process.memoryUsage();
  metrics.system.cpuUsage = process.cpuUsage();
}

// Monitoring middleware
export function setupMonitoring(app: Express) {
  // Request tracking middleware
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    // Store original end function
    const originalEnd = res.end;

    // Override end function to capture metrics
    res.end = function (...args: any[]): Response {
      const duration = Date.now() - start;

      // Record metrics
      recordResponseTime(duration);
      recordRequest(req.method, req.path, res.statusCode);

      // Call original end with all arguments
      return originalEnd.apply(res, args as any);
    } as any;

    next();
  });

  // Update system metrics every 30 seconds
  setInterval(updateSystemMetrics, 30000);

  console.log("✅ Monitoring middleware configured");
}

// Register monitoring endpoints
export function registerMonitoringRoutes(app: Express) {
  // Get all metrics
  app.get("/api/metrics", (req, res) => {
    updateSystemMetrics();
    res.json({
      ...metrics,
      timestamp: new Date(),
    });
  });

  // Get health status
  app.get("/api/health", (req, res) => {
    const isHealthy =
      metrics.errors.total < 100 && // Not too many errors
      metrics.system.memoryUsage.heapUsed <
        metrics.system.memoryUsage.heapTotal * 0.9; // Memory not exhausted

    res.status(isHealthy ? 200 : 503).json({
      status: isHealthy ? "healthy" : "degraded",
      uptime: process.uptime(),
      timestamp: new Date(),
      checks: {
        memory:
          metrics.system.memoryUsage.heapUsed <
          metrics.system.memoryUsage.heapTotal * 0.9,
        errors: metrics.errors.total < 100,
        requests: metrics.requests.total > 0,
      },
    });
  });

  // Get specific metric category
  app.get("/api/metrics/:category", (req, res) => {
    const category = req.params.category as keyof Metrics;

    if (!metrics[category]) {
      return res.status(404).json({
        error: "Metric category not found",
        available: Object.keys(metrics),
      });
    }

    res.json({
      category,
      data: metrics[category],
      timestamp: new Date(),
    });
  });

  // Get performance summary
  app.get("/api/metrics/summary/performance", (req, res) => {
    res.json({
      responseTime: {
        avg: Math.round(metrics.responseTime.avg),
        p50: Math.round(metrics.responseTime.p50),
        p95: Math.round(metrics.responseTime.p95),
        p99: Math.round(metrics.responseTime.p99),
      },
      requests: {
        total: metrics.requests.total,
        rpm: metrics.requests.total / (metrics.system.uptime / 60 || 1),
      },
      errors: {
        total: metrics.errors.total,
        rate: (metrics.errors.total / metrics.requests.total) * 100 || 0,
      },
      voice: {
        voiceRate:
          (metrics.voice.voiceMessages / metrics.voice.totalMessages) * 100 ||
          0,
        streamingRate:
          (metrics.voice.streamingRequests / metrics.voice.totalMessages) *
            100 || 0,
        averageLatency: Math.round(metrics.voice.averageLatency),
      },
    });
  });

  // Reset metrics (for testing)
  app.post("/api/metrics/reset", (req, res) => {
    // Only allow in development
    if (process.env.NODE_ENV === "production") {
      return res.status(403).json({
        error: "Metrics reset not allowed in production",
      });
    }

    // Reset all metrics
    Object.assign(metrics, {
      requests: {
        total: 0,
        byMethod: {},
        byRoute: {},
        byStatus: {},
      },
      responseTime: {
        total: 0,
        count: 0,
        avg: 0,
        min: Infinity,
        max: 0,
        p50: 0,
        p95: 0,
        p99: 0,
      },
      voice: {
        totalMessages: 0,
        voiceMessages: 0,
        textMessages: 0,
        streamingRequests: 0,
        pipecatSessions: 0,
        averageLatency: 0,
      },
      errors: {
        total: 0,
        byType: {},
        last10: [],
      },
      ai: {
        totalRequests: 0,
        successfulResponses: 0,
        failedResponses: 0,
        averageTokens: 0,
        totalTokens: 0,
      },
      system: {
        uptime: 0,
        startTime: new Date(),
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage(),
      },
    });

    responseTimeHistory.length = 0;

    res.json({
      success: true,
      message: "Metrics reset successfully",
    });
  });

  console.log("✅ Monitoring routes registered");
}

// Export metrics for use in other modules
export function getMetrics(): Metrics {
  updateSystemMetrics();
  return metrics;
}

// Log metrics summary (for debugging)
export function logMetricsSummary() {
  updateSystemMetrics();

  console.log("\n📊 === METRICS SUMMARY ===");
  console.log(`⏱️  Uptime: ${Math.round(metrics.system.uptime)}s`);
  console.log(`📨 Total Requests: ${metrics.requests.total}`);
  console.log(
    `⚡ Avg Response Time: ${Math.round(metrics.responseTime.avg)}ms`,
  );
  console.log(
    `🎤 Voice Messages: ${metrics.voice.voiceMessages} / ${metrics.voice.totalMessages}`,
  );
  console.log(`🤖 AI Requests: ${metrics.ai.totalRequests}`);
  console.log(`❌ Errors: ${metrics.errors.total}`);
  console.log(
    `💾 Memory: ${Math.round(metrics.system.memoryUsage.heapUsed / 1024 / 1024)}MB / ${Math.round(metrics.system.memoryUsage.heapTotal / 1024 / 1024)}MB`,
  );
  console.log("========================\n");
}

// Log metrics summary every 5 minutes in development
if (process.env.NODE_ENV === "development") {
  setInterval(logMetricsSummary, 5 * 60 * 1000);
}
