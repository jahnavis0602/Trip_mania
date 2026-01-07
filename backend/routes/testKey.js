import express from "express";
import { OpenAI } from "openai";

const router = express.Router();

// Test your OpenAI API key by listing models
router.get("/test-openai", async (req, res) => {
  try {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Fetch available models
    const response = await openai.models.list();

    res.json({
      success: true,
      message: "✅ OpenAI API key is valid!",
      modelCount: response.data.length,
      sampleModels: response.data.slice(0, 5).map((m) => m.id), // show 5 models
    });
  } catch (error) {
    console.error("❌ OpenAI key test failed:", error.message);

    res.status(500).json({
      success: false,
      message: "❌ Failed to verify OpenAI API key",
      error: error.message,
      hint: "Check if OPENAI_API_KEY is set correctly in your .env file",
    });
  }
});

export default router;
