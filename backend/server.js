// backend/server.js

import dotenv from "dotenv";
dotenv.config();

console.log("Loaded OPENAI_API_KEY:", process.env.OPENAI_API_KEY ? "✅ Present" : "❌ Missing");

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan"; // <--- logging middleware
import { fileURLToPath } from "url";
import { dirname } from "path";

// Import routes
import aiRoutes from "./routes/ai.js";
import travelRoutes from "./routes/travel.js";
import ragRoutes from "./routes/rag.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

/* ---------------------------
   ✅ Security & Middleware
---------------------------- */

// Security headers
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // max requests per IP
  standardHeaders: true, // return rate limit info in headers
  legacyHeaders: false,
  message: "⚠️ Too many requests, please try again later.",
});
app.use(limiter);

// CORS configuration
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || ["http://localhost:5173"],
    credentials: true,
  })
);

// Logging (dev mode only)
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

/* ---------------------------
   ✅ Routes
---------------------------- */

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    service: "Travel Itinerary Backend",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// API routes
app.use("/api/ai", aiRoutes);
app.use("/api/travel", travelRoutes);
app.use("/api/rag", ragRoutes);

/* ---------------------------
   ✅ Error Handling
---------------------------- */

// Catch JSON parsing errors
app.use((err, req, res, next) => {
  console.error("❌ Error:", err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }

  return res.status(err.status || 500).json({
    error:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

/* ---------------------------
   ✅ Start Server
---------------------------- */
app.listen(PORT, () => {
  console.log(`🚀 Travel Itinerary Backend running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(
    `🔗 Allowed CORS Origins: ${process.env.CORS_ORIGIN || "http://localhost:5173"}`
  );
});
