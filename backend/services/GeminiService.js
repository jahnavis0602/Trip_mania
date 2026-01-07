// backend/services/GeminiService.js
import { GoogleGenerativeAI } from "@google/generative-ai";

class GeminiService {
  constructor() {
    this.apiKey = process.env.GOOGLE_API_KEY;
    this.modelName = process.env.GENAI_MODEL || "gemini-2.0-flash";

    if (!this.apiKey) {
      console.warn("⚠️ GOOGLE_API_KEY missing. Using fallback mode.");
      this.client = null;
      return;
    }

    try {
      this.genAI = new GoogleGenerativeAI(this.apiKey);
      this.model = this.genAI.getGenerativeModel({ model: this.modelName });
      console.log(`✅ Gemini initialized (model: ${this.modelName})`);
    } catch (err) {
      console.error("❌ Failed to initialize Gemini:", err.message);
      this.model = null;
    }
  }

  /* ---------------------------------------------------------
     🧠 Generate Embeddings
  --------------------------------------------------------- */
  async generateEmbedding(text) {
    if (!this.model) {
      console.warn("⚠️ Gemini unavailable — returning mock embedding.");
      return Array(10).fill(0.1);
    }

    try {
      const embeddingModel = this.genAI.getGenerativeModel({
        model: "text-embedding-004",
      });

      const result = await embeddingModel.embedContent(text.substring(0, 8000));
      return result.embedding.values;
    } catch (err) {
      console.error("❌ Gemini Embedding Error:", err.message);
      return Array(10).fill(0.1);
    }
  }

  /* ---------------------------------------------------------
     🧭 Generate Itinerary (RAG + Gemini)
  --------------------------------------------------------- */
  async generateItinerary(preferences, ragContext) {
    if (!this.model) {
      console.warn("⚠️ Gemini unavailable — returning fallback itinerary.");
      return this.generateFallbackItinerary(preferences);
    }

    try {
      const systemPrompt = `
You are an expert travel planner AI.
Always return ONLY valid JSON.
Include morning, afternoon, evening.
Use realistic times, transport, distances, and costs.
Add dining suggestions, tips, and local insights.
      `;

      const contextText = (ragContext || [])
        .map((d) => `[${d.metadata?.source}] ${d.content}`)
        .join("\n\n");

      const userPrompt = `
Create a ${preferences.days}-day travel itinerary for ${preferences.destination}.

TRAVELER INFO:
- Budget: ${preferences.budget}
- Style: ${preferences.travelStyle}
- Group Size: ${preferences.groupSize}
- Interests: ${preferences.preferences?.join(", ") || "general sightseeing"}
- Start Date: ${preferences.startDate}

LOCAL CONTEXT:
${contextText}

Return ONLY valid JSON with:
{
  "destination": "",
  "days": [],
  "metadata": {}
}
      `;

      const result = await this.model.generateContent([
        { role: "user", content: `${systemPrompt}\n${userPrompt}` },
      ]);

      const text = result.response.text().trim();

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch?.[0] || "{}");

      return parsed;
    } catch (err) {
      console.error("❌ Gemini Itinerary Error:", err.message);
      return this.generateFallbackItinerary(preferences);
    }
  }

  /* ---------------------------------------------------------
     📅 Simple Day Calculator
  --------------------------------------------------------- */
  calculateDays(startDate, endDate) {
    const s = new Date(startDate);
    const e = new Date(endDate);
    return Math.max(1, Math.ceil((e - s) / (1000 * 60 * 60 * 24)));
  }

  /* ---------------------------------------------------------
     🔄 Fallback Itinerary (if Gemini fails)
  --------------------------------------------------------- */
  generateFallbackItinerary(preferences) {
    const days = preferences.days || 3;

    const itinerary = {
      itinerary_id: `fallback_${Date.now()}`,
      destination: preferences.destination,
      days: [],
      metadata: {
        budget_estimate: days * 120,
        total_walking_km: days * 4,
        total_duration_days: days,
        confidence_score: 0.4,
      },
    };

    for (let i = 0; i < days; i++) {
      const baseDate = new Date(preferences.startDate);
      baseDate.setDate(baseDate.getDate() + i);

      itinerary.days.push({
        date: baseDate.toISOString().split("T")[0],
        segments: [
          {
            time: "09:00",
            title: "Morning Exploration",
            description: `Explore top attractions in ${preferences.destination}.`,
            duration_mins: 180,
            category: "attraction",
            estimatedCost: 20,
          },
          {
            time: "13:00",
            title: "Local Lunch",
            description: "Enjoy local cuisine.",
            duration_mins: 90,
            category: "dining",
            estimatedCost: 15,
          },
          {
            time: "15:30",
            title: "Afternoon Activity",
            description: `Continue exploring ${preferences.destination}.`,
            duration_mins: 180,
            category: "attraction",
            estimatedCost: 25,
          },
        ],
        totalCost: 60,
        walkingDistance: 4,
        weather: {
          temp: 26,
          condition: "Clear",
          icon: "01d",
        },
      });
    }

    return itinerary;
  }
}

export default new GeminiService();
