// backend/server.js
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import fetch from "node-fetch";
import { fileURLToPath } from "url";
import { dirname } from "path";

/* -------------------------------------------------------------------------- */
/* 🤖 Initialize Gemini (Global Model for RAG)                                 */
/* -------------------------------------------------------------------------- */
import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY missing in .env — RAG will fail");
}

const gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

global.geminiModel = gemini.getGenerativeModel({
  model: "gemini-2.0-flash",
});
console.log("✨ Gemini model initialized");

// Routes

import aiRoutes from "./routes/ai.js";
import travelRoutes from "./routes/travel.js";
import ragRoutes from "./routes/rag.js";
import userRoutes from "./routes/users.js";
import tripRoutes from "./routes/trips.js";
import destinationsRoutes from "./routes/destinations.js";
import testKeyRouter from "./routes/testKey.js";
import { startWeeklyIngest } from "./scheduler/weeklyScheduler.js";
import aiParserRouter from "./routes/aiParser.js";
import destinationInsightsRoute from "./routes/destinationInsights.js";
startWeeklyIngest();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

/* -------------------------------------------------------------------------- */
/* 🧠 FIXED CORS SETUP — Authorization header WILL NOW PASS                  */
/* -------------------------------------------------------------------------- */

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
  : [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "https://your-production-domain.com",
    ];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn("❌ Blocked CORS Origin:", origin);
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",       // FIXED: This is required!
    "X-Requested-With",
  ],
  exposedHeaders: ["Authorization"],
  credentials: true,
};

app.use(cors(corsOptions));

// Handle ALL preflight OPTIONS requests
app.options("*", cors(corsOptions));

/* DEBUG: log incoming headers so we can confirm Authorization arrives */
app.use((req, res, next) => {
  console.log("🔎 Incoming request:", req.method, req.originalUrl);
  console.log("📨 Headers:", req.headers); // You can remove after debugging
  next();
});

/* -------------------------------------------------------------------------- */
/* 🛡️ Security                                                               */
/* -------------------------------------------------------------------------- */
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 3000,               // allow 3000 requests per minute (dev safe)
  message: "Too many requests, slow down.",
});
app.use(limiter);

/* -------------------------------------------------------------------------- */
/* 🧩 Body Parsing                                                            */
/* -------------------------------------------------------------------------- */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));


/* -------------------------------------------------------------------------- */
/* ❤️ Health Check                                                           */
/* -------------------------------------------------------------------------- */
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    amadeusEnabled: !!process.env.AMADEUS_API_KEY,
    geoapifyEnabled: !!process.env.GEOAPIFY_API_KEY,
    unsplashEnabled: !!process.env.UNSPLASH_ACCESS_KEY,
    openWeatherEnabled: !!process.env.OPENWEATHER_API_KEY,
    geminiEnabled: !!process.env.GOOGLE_API_KEY,
  });
});

app.use("/api/rag/destination-insights", destinationInsightsRoute);

/* -------------------------------------------------------------------------- */
/* 🚀 API Routes                                                             */
/* -------------------------------------------------------------------------- */
app.use("/api", testKeyRouter);
app.use("/api/ai", aiRoutes);
app.use("/api/travel/places", destinationsRoutes);
app.use("/api/travel", travelRoutes);
app.use("/api/rag", ragRoutes);
app.use("/api/users", userRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/ai/parser", aiParserRouter);

/* -------------------------------------------------------------------------- */
/* 📸 Unsplash API                                                            */
/* -------------------------------------------------------------------------- */
app.get("/api/images/search", async (req, res) => {
  try {
    const query = req.query.query || "travel";
    const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY;

    if (!UNSPLASH_ACCESS_KEY) {
      return res.status(500).json({ error: "Unsplash API key missing" });
    }

    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
      query
    )}&orientation=landscape&client_id=${UNSPLASH_ACCESS_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    const images = data.results?.map((img) => img.urls?.regular) || [];
    res.json({ images });
  } catch (error) {
    console.error("❌ Unsplash fetch error:", error);
    res.status(500).json({ error: "Failed to fetch Unsplash images" });
  }
});

/* -------------------------------------------------------------------------- */
/* ⚠️ Error Handler                                                          */
/* -------------------------------------------------------------------------- */
app.use((err, req, res, next) => {
  console.error("❌ Uncaught Error:", err.stack || err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }

  res.status(err.status || 500).json({
    error:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

/* -------------------------------------------------------------------------- */
/* 🚫 404 Fallback                                                           */
/* -------------------------------------------------------------------------- */
app.use("*", (req, res) => {
  console.warn(`⚠️ Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: "Route not found" });
});

/* -------------------------------------------------------------------------- */
/* 🏁 Start Server                                                           */
/* -------------------------------------------------------------------------- */
app.listen(PORT, () => {
  console.log(`🚀 Travel Itinerary Backend running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 CORS Allowed Origins: ${allowedOrigins.join(", ")}`);
  console.log(`✅ Available Routes:
    - POST /api/travel/flights/search
    - POST /api/travel/hotels/search
    - POST /api/travel/weather/forecast
    - POST /api/travel/places/search
    - GET  /api/images/search
    - GET  /api/trips
    - POST /api/trips
    - GET  /health
  `);
});
