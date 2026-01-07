import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post("/understand", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Missing text input" });
    }

    console.log("📝 AI Parser Input:", text);

    const model = genAI.getGenerativeModel({
     model: process.env.GENAI_MODEL
    });


    const prompt = `
Extract structured meaning from this travel query.

Return STRICT JSON only. DO NOT wrap in \`\`\`, DO NOT add explanations.

Fields to extract:
{
  "destinations": [array of city names],
  "days": number or null,
  "budget": number or null,
  "currency": "INR" | "USD" | "EUR" | null,
  "preferences": [array of themes like food, beaches, photography, etc.],
  "travelStyle": "budget" | "luxury" | "balanced" | "family" | "backpacker" | null
}

If user did not specify values, guess from context.

User Query: "${text}"
`;

    const result = await model.generateContent(prompt);

    // ↓↓↓ Gemini sometimes returns markdown code fences
    let raw = result.response.text().trim();

    console.log("📦 Raw AI Output:", raw);

    // CLEAN JSON → remove code blocks like ```json ... ```
    raw = raw.replace(/```json/gi, "").replace(/```/g, "").trim();

    // Some Gemini outputs: "Here is the JSON:\n{ ... }"
    raw = raw.replace(/^.+?\{/, "{"); // remove text before first {
    raw = raw.replace(/\}[^}]*$/, "}"); // remove trailing notes after last }

    console.log("🧹 Cleaned JSON:", raw);

    let parsed;

    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      console.error("❌ JSON Parse Error:", err.message);
      return res.status(422).json({
        error: "AI returned invalid JSON",
        raw,
      });
    }

    // Validate shape
    parsed.destinations = parsed.destinations || [];
    parsed.preferences = parsed.preferences || [];
    parsed.travelStyle = parsed.travelStyle || null;

    // Convert single destination → array
    if (!Array.isArray(parsed.destinations)) {
    parsed.destinations = parsed.destinations ? [parsed.destinations] : [];
    }

    // Normalize travel style
    const style = (parsed.travelStyle || "").toLowerCase();

    // --------------------------------------------
    // ⭐ SMART BUDGET HANDLING
    // --------------------------------------------
    if (!parsed.budget || parsed.budget === 0) {
    // Auto-assign budget based on travel style
    if (style.includes("budget") || style.includes("backpack")) {
        parsed.budget = 8000;
    } else if (style.includes("luxury")) {
        parsed.budget = 50000;
    } else if (style.includes("family")) {
        parsed.budget = 25000;
    } else {
        // Balanced / unknown travel style
        parsed.budget = 20000;
    }
    }

    // Currency defaults to INR unless model gave something else
    parsed.currency = parsed.currency || "INR";

    res.json(parsed);
  } catch (err) {
    console.error("AI Parser Error:", err);
    res.status(500).json({
      error: "AI parsing failed",
      details: err.message,
    });
  }
});

export default router;
