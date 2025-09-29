// backend/services/openaiService.js
import { OpenAI } from "openai";

class OpenAIService {
  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      console.warn(
        "⚠️ OPENAI_API_KEY environment variable is missing. Using fallback itineraries and mock embeddings."
      );
      this.client = null; // OpenAI client not available
    } else {
      this.client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }
  }

  // Generate embedding for a text
  async generateEmbedding(text) {
    if (!this.client) {
      console.warn("⚠️ OpenAI client not available. Returning mock embedding.");
      // Return a simple mock embedding
      return Array(10).fill(0.1);
    }

    try {
      const response = await this.client.embeddings.create({
        model: "text-embedding-ada-002",
        input: text.substring(0, 8000), // Limit input length
      });
      return response.data[0].embedding;
    } catch (error) {
      console.error("OpenAI Embedding Error:", error.message);
      // Fallback to mock embedding
      return Array(10).fill(0.1);
    }
  }

  // Generate itinerary using OpenAI
  async generateItinerary(preferences, ragContext) {
    if (!this.client) {
      console.warn("⚠️ OpenAI client not available. Returning fallback itinerary.");
      return this.generateFallbackItinerary(preferences);
    }

    try {
      const systemPrompt = `You are an expert travel planner. Respond ONLY with valid JSON in the exact format required. Include day-by-day itinerary, activities, locations, costs, walking distances, and weather.`;

      const contextString = ragContext.chunks
        .map(
          (chunk) =>
            `[${chunk.source}] ${chunk.content} (Rating: ${
              chunk.metadata.rating || "N/A"
            })`
        )
        .join("\n\n");

      const userPrompt = `Create a ${this.calculateDays(
        preferences.startDate,
        preferences.endDate
      )}-day itinerary for ${preferences.destination.name}, ${
        preferences.destination.country
      }.

TRAVELER DETAILS:
- Budget: ${preferences.budget}
- Travel pace: ${preferences.pace}
- Group: ${preferences.groupType} (${preferences.groupSize} people)
- Interests: ${preferences.interests.join(", ")}
- Dates: ${preferences.startDate} to ${preferences.endDate}
- Accommodation: ${preferences.accommodationType}
- Transport: ${preferences.transportPreference}

RETRIEVED LOCAL CONTEXT:
${contextString}

Requirements:
1. Include morning, afternoon, and evening activities
2. Add realistic travel times between locations
3. Suggest dining options that match the budget
4. Include practical tips and local insights
5. Add booking links where possible
6. Ensure activities match the stated interests
7. Respect the travel pace
8. Consider the group type`;

      const response = await this.client.chat.completions.create({
        model: "gpt-4-turbo",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 4000,
        temperature: 0.7,
      });

      const content = response.choices?.[0]?.message?.content;
      return JSON.parse(content);
    } catch (error) {
      console.error("OpenAI Itinerary Generation Error:", error.message);
      return this.generateFallbackItinerary(preferences);
    }
  }

  // Calculate number of days between two dates
  calculateDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays);
  }

  // Fallback itinerary if OpenAI fails or API key missing
  generateFallbackItinerary(preferences) {
    const days = this.calculateDays(preferences.startDate, preferences.endDate);
    const itinerary = {
      itinerary_id: `fallback_${Date.now()}`,
      destination: preferences.destination,
      days: [],
      metadata: {
        budget_estimate:
          days *
          (preferences.budget === "low"
            ? 80
            : preferences.budget === "high"
            ? 250
            : 150),
        total_walking_km: days * 4,
        total_duration_days: days,
        confidence_score: 0.5,
      },
    };

    for (let i = 0; i < days; i++) {
      const date = new Date(preferences.startDate);
      date.setDate(date.getDate() + i);

      itinerary.days.push({
        date: date.toISOString().split("T")[0],
        segments: [
          {
            time: "09:00",
            title: "Morning Exploration",
            description: `Explore ${preferences.destination.name}`,
            duration_mins: 180,
            location: {
              name: preferences.destination.name,
              address: "City Center",
              coordinates: preferences.destination.coordinates || [0, 0],
            },
            category: "attraction",
            estimatedCost: 30,
            sources: ["fallback"],
          },
          {
            time: "13:00",
            title: "Local Lunch",
            description: "Enjoy authentic local cuisine",
            duration_mins: 90,
            location: {
              name: "Local Restaurant",
              address: "City Center",
              coordinates: preferences.destination.coordinates || [0, 0],
            },
            category: "dining",
            estimatedCost: 25,
            sources: ["fallback"],
          },
          {
            time: "15:30",
            title: "Afternoon Activities",
            description: "Continue exploring local attractions",
            duration_mins: 180,
            location: {
              name: "Tourist Area",
              address: "Main District",
              coordinates: preferences.destination.coordinates || [0, 0],
            },
            category: "attraction",
            estimatedCost: 20,
            sources: ["fallback"],
          },
        ],
        totalCost: 75,
        walkingDistance: 4.0,
        weather: {
          temp: 22,
          condition: "pleasant",
          icon: "01d",
        },
      });
    }

    return itinerary;
  }
}

// Export singleton instance for ES module usage
export default new OpenAIService();
