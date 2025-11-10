import { Express, Request, Response, NextFunction } from "express";
import cors from "cors";

// Security headers configuration
export function setupSecurityHeaders(app: Express) {
  // CORS configuration
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",")
    : ["http://localhost:5000", "http://localhost:3000"];

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, Postman, etc.)
        if (!origin) return callback(null, true);

        if (allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          console.warn(`⚠️  Blocked CORS request from: ${origin}`);
          callback(new Error("Not allowed by CORS"));
        }
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
      exposedHeaders: ["Content-Range", "X-Content-Range"],
      maxAge: 86400, // 24 hours
    }),
  );

  // Custom security headers (Helmet-like)
  app.use((req, res, next) => {
    // Prevent clickjacking
    res.setHeader("X-Frame-Options", "DENY");

    // Prevent MIME type sniffing
    res.setHeader("X-Content-Type-Options", "nosniff");

    // Enable XSS protection
    res.setHeader("X-XSS-Protection", "1; mode=block");

    // Referrer policy
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

    // Content Security Policy
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://unpkg.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://models.inference.ai.azure.com https://api.daily.co wss://api.daily.co",
      "media-src 'self' blob:",
      "frame-src 'self' https://*.daily.co",
      "worker-src 'self' blob:",
    ].join("; ");

    res.setHeader("Content-Security-Policy", csp);

    // Permissions Policy (formerly Feature Policy)
    const permissionsPolicy = [
      "microphone=(self)",
      "camera=()",
      "geolocation=()",
      "payment=()",
    ].join(", ");

    res.setHeader("Permissions-Policy", permissionsPolicy);

    // Remove powered-by header
    res.removeHeader("X-Powered-By");

    // Strict Transport Security (HTTPS only in production)
    if (process.env.NODE_ENV === "production") {
      res.setHeader(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains; preload",
      );
    }

    next();
  });

  console.log("✅ Security headers configured");
  console.log(`🔒 CORS allowed origins: ${allowedOrigins.join(", ")}`);
}

// Input sanitization helper
export function sanitizeInput(input: string): string {
  if (!input) return "";

  // Remove potentially dangerous characters
  return input
    .replace(/[<>]/g, "") // Remove angle brackets
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, "") // Remove event handlers
    .trim();
}

// Request body size limits
export const bodySizeLimits = {
  json: "10mb", // For API requests
  urlencoded: "10mb",
  text: "10mb",
};

// IP-based request tracking for security monitoring
const requestTracker = new Map<
  string,
  { count: number; lastRequest: number; suspicious: boolean }
>();

export function trackRequest(ip: string): boolean {
  const now = Date.now();
  const record = requestTracker.get(ip);

  if (!record) {
    requestTracker.set(ip, {
      count: 1,
      lastRequest: now,
      suspicious: false,
    });
    return false;
  }

  // Reset counter if more than 1 minute has passed
  if (now - record.lastRequest > 60000) {
    record.count = 1;
    record.lastRequest = now;
    record.suspicious = false;
    return false;
  }

  record.count++;
  record.lastRequest = now;

  // Mark as suspicious if more than 100 requests per minute
  if (record.count > 100) {
    record.suspicious = true;
    console.warn(
      `⚠️  Suspicious activity detected from IP: ${ip} (${record.count} requests in 1 minute)`,
    );
    return true;
  }

  return false;
}

// Clean up old tracking records periodically
setInterval(() => {
  const now = Date.now();
  const entries = Array.from(requestTracker.entries());
  for (const [ip, record] of entries) {
    if (now - record.lastRequest > 300000) {
      // 5 minutes
      requestTracker.delete(ip);
    }
  }
}, 60000); // Clean up every minute

// API key validation (for external integrations)
export function validateApiKey(key: string | undefined): boolean {
  if (!key) return false;

  const validKeys = process.env.API_KEYS?.split(",") || [];
  return validKeys.includes(key);
}

// Request logger for security audit
export function logSecurityEvent(
  type: "AUTH" | "RATE_LIMIT" | "CORS" | "SUSPICIOUS",
  message: string,
  metadata?: Record<string, any>,
) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    type,
    message,
    ...metadata,
  };

  console.log(
    `🔐 [SECURITY] ${type}: ${message}`,
    metadata ? JSON.stringify(metadata) : "",
  );

  // In production, send to monitoring service (Sentry, DataDog, etc.)
  if (process.env.NODE_ENV === "production" && process.env.SENTRY_DSN) {
    // Example: Sentry.captureMessage(message, { level: 'warning', extra: metadata });
  }
}
