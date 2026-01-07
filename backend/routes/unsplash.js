// backend/routes/unsplash.js
import express from "express";
import axios from "axios";

const router = express.Router();

/**
 * GET /api/unsplash/search?query=paris
 * Fetches a travel image for the given query using Unsplash API
 */
router.get("/search", async (req, res) => {
  try {
    const query = req.query.query;
    if (!query) {
      return res.status(400).json({ error: "Missing query parameter" });
    }

    const response = await axios.get("https://api.unsplash.com/search/photos", {
      params: {
        query,
        per_page: 1,
        orientation: "landscape",
        client_id: process.env.UNSPLASH_ACCESS_KEY,
      },
    });

    const results = response.data.results;

    if (results.length === 0) {
      return res.json({
        success: true,
        imageUrl: null,
        message: "No image found",
      });
    }

    const imageUrl = results[0].urls.regular;
    res.json({ success: true, imageUrl });
  } catch (error) {
    console.error("Unsplash API error:", error.message);
    res.status(500).json({ success: false, error: "Failed to fetch image" });
  }
});

export default router;
