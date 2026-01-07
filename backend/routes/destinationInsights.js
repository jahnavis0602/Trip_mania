// backend/routes/destinationInsights.js
import express from "express";
import { ragService } from "../services/ragService.js";

const router = express.Router();

/**
 * POST /api/rag/destination-insights
 * Body: { query: "Goa" }
 */
router.post("/", async (req, res) => {
  try {
    const q = (req.body.query || "").trim();
    if (!q) return res.status(400).json({ error: "Query required" });

    // Ask RAG/AI to generate rich destination insights
    const prompt = `
      Provide detailed travel insights for destination: ${q}.
      Return ONLY valid JSON with keys:
      {
        "bestTime": "",
        "costPerDay": 0,
        "popularity": 0,
        "similarPlaces": [],
        "attractions": "",
        "tips": "",
        "budgetBreakdown": "",
        "experiences": ""
      }
    `;

    const result = await ragService.generateJSON(prompt);

    res.json(result);
  } catch (err) {
    console.error("Destination insights error:", err);
    res.status(500).json({ error: "Failed to fetch destination insights" });
  }
});

export default router;
