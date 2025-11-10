import session from "express-session";
import {
  Express,
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";
import crypto from "crypto";

// Extend Express Request type to include session
declare module "express-session" {
  interface SessionData {
    userId?: string;
    username?: string;
    createdAt?: Date;
  }
}

// Session configuration
export function setupSession(app: Express) {
  const sessionSecret =
    process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

  if (!process.env.SESSION_SECRET) {
    console.warn(
      "⚠️  SESSION_SECRET not set. Using random secret (sessions will reset on server restart)",
    );
  }

  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: "lax",
      },
      name: "vox.sid",
    }),
  );

  console.log("✅ Session middleware configured");
}

// Authentication middleware
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "Please log in to access this resource",
      code: "AUTH_REQUIRED",
    });
  }
  next();
}

// Optional authentication (doesn't block if not authenticated)
export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  // Just attach user info if available, don't block
  if (req.session.userId) {
    console.log(
      `🔐 Authenticated user: ${req.session.username || req.session.userId}`,
    );
  }
  next();
}

// Create session for user (simple implementation)
export function createSession(req: Request, userId: string, username?: string) {
  req.session.userId = userId;
  req.session.username = username;
  req.session.createdAt = new Date();
  console.log(`✅ Session created for user: ${userId}`);
}

// Destroy session (logout)
export function destroySession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("❌ Error destroying session:", err);
        reject(err);
      } else {
        console.log("✅ Session destroyed");
        resolve();
      }
    });
  });
}

// Get current user from session
export function getCurrentUser(req: Request) {
  if (!req.session.userId) {
    return null;
  }

  return {
    id: req.session.userId,
    username: req.session.username,
    createdAt: req.session.createdAt,
  };
}

// Simple anonymous user creation (for demo/testing)
export function createAnonymousSession(req: Request) {
  const anonymousId = `anon_${crypto.randomBytes(8).toString("hex")}`;
  const timestamp = Date.now();
  const username = `Guest_${timestamp.toString().slice(-6)}`;

  createSession(req, anonymousId, username);

  return {
    id: anonymousId,
    username,
    isAnonymous: true,
  };
}

// Auth routes
export function registerAuthRoutes(app: Express) {
  // Create anonymous session (for quick start)
  app.post("/api/auth/anonymous", (req, res) => {
    try {
      const user = createAnonymousSession(req);
      res.json({
        success: true,
        user,
        message: "Anonymous session created",
      });
    } catch (error: any) {
      console.error("Error creating anonymous session:", error);
      res.status(500).json({
        error: "Failed to create session",
        message: error.message,
      });
    }
  });

  // Get current user
  app.get("/api/auth/me", (req, res) => {
    const user = getCurrentUser(req);

    if (!user) {
      return res.status(401).json({
        error: "Not authenticated",
        code: "NO_SESSION",
      });
    }

    res.json({ user });
  });

  // Logout
  app.post("/api/auth/logout", async (req, res) => {
    try {
      await destroySession(req);
      res.json({
        success: true,
        message: "Logged out successfully",
      });
    } catch (error: any) {
      res.status(500).json({
        error: "Failed to logout",
        message: error.message,
      });
    }
  });

  // Health check (no auth required)
  app.get("/api/auth/status", (req, res) => {
    res.json({
      authenticated: !!req.session.userId,
      user: getCurrentUser(req),
    });
  });

  console.log("✅ Auth routes registered");
}

// Rate limiting middleware (simple implementation)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(
  maxRequests: number = 100,
  windowMs: number = 15 * 60 * 1000,
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const identifier = req.session.userId || req.ip || "unknown";
    const now = Date.now();

    const record = rateLimitMap.get(identifier);

    if (!record || now > record.resetAt) {
      // Create new record
      rateLimitMap.set(identifier, {
        count: 1,
        resetAt: now + windowMs,
      });
      return next();
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({
        error: "Too many requests",
        message: `Rate limit exceeded. Try again in ${Math.ceil((record.resetAt - now) / 1000)} seconds.`,
        code: "RATE_LIMIT_EXCEEDED",
      });
    }

    record.count++;
    next();
  };
}

// Cleanup rate limit map periodically
setInterval(() => {
  const now = Date.now();
  const entries = Array.from(rateLimitMap.entries());
  for (const [key, record] of entries) {
    if (now > record.resetAt) {
      rateLimitMap.delete(key);
    }
  }
}, 60 * 1000); // Clean up every minute
