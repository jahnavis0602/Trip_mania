// ==============================
// 🤖 ai.js - AI Route (OpenRouter + OpenAI fallback)
// ==============================

import express from "express";
import { body, validationResult } from "express-validator";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { ragService } from "../services/ragService.js";
import { travelApiService } from "../services/travelApiService.js";

const router = express.Router();

function safeCost(value) {
  if (value == null) return 0;

  // If already number
  if (typeof value === "number") return value;

  // If object → stringify then extract digits
  if (typeof value === "object") {
    value = JSON.stringify(value);
  }

  // If array → take first element
  if (Array.isArray(value)) {
    value = value[0] || "";
  }

  // Finally treat as string
  const numeric = String(value).replace(/[^\d]/g, "");
  return parseInt(numeric) || 0;
}

let aiModel;
try {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
  aiModel = genAI.getGenerativeModel({ model: process.env.GENAI_MODEL });

  console.log(`✅ Gemini client initialized (${process.env.GENAI_MODEL})`);
} catch (err) {
  console.error("❌ Failed to initialize Gemini client:", err.message);
}

// ==============================
// 📍 Validation Middleware
// ==============================
const validateItineraryRequest = [
  body("destination").notEmpty().trim().isLength({ min: 2, max: 100 }),
  body("days").isInt({ min: 1, max: 30 }),
  body("budget").isInt({ min: 100, max: 100000 }),
  body("preferences").isArray().optional(),
  body("travelStyle").optional().isIn(["budget", "balanced", "luxury", "backpacker", "family"]),
  body("groupSize").isInt({ min: 1, max: 20 }).optional(),
];

// ==============================
// 💰 Budget Feasibility Checker
// ==============================
function checkBudgetFeasibility(destination, days, budget, travelStyle) {
  // Minimum daily cost range (in INR)
  const minDailyCost = {
    backpacker: 800,
    budget: 1200,
    balanced: 2000,
    luxury: 6000,
    family: 2500,
  };

  const minDaily = minDailyCost[travelStyle] || minDailyCost["balanced"];
  const minimumRequired = minDaily * days;

  if (budget < minimumRequired) {
    return {
      ok: false,
      minimumRequired,
      message: `A ${days}-day trip to ${destination} with ₹${budget} is not realistic for a ${travelStyle} trip. 
Minimum recommended budget: ₹${minimumRequired}. 
Please increase your budget or reduce the trip duration.`,
    };
  }

  return { ok: true };
}

// ==============================
// ✈️ POST: Generate Itinerary
// ==============================
router.post("/generate-itinerary", validateItineraryRequest, async (req, res) => {
  try {
    console.log("📩 Received payload:", req.body);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { destination, days, budget, preferences, travelStyle, groupSize } = req.body;
    // 🔍  Budget Feasibility Check (before AI call)
    const budgetCheck = checkBudgetFeasibility(destination, days, budget, travelStyle);

    if (!budgetCheck.ok) {
      return res.status(400).json({
        success: false,
        errorType: "LOW_BUDGET",
        message: budgetCheck.message,
        minimumRequired: budgetCheck.minimumRequired,
      });
    }

    console.log(`🧭 Generating itinerary for ${destination} (${days} days)`);

    // Step 1️⃣: Retrieve contextual info (RAG)
    const context = await ragService.retrieveContext(
      `${destination} travel guide attractions activities`,
      { destination: destination.toLowerCase() }
    );

    // Step 2️⃣: Build AI prompts
    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildUserPrompt(destination, {
      days,
      budget,
      preferences: preferences || [],
      travelStyle,
      groupSize: groupSize || 1,
    }, context);

    // Step 4️⃣: Call AI API
    const prompt = `${systemPrompt}\n\n${userPrompt}`;

    const genRes = await aiModel.generateContent(prompt);
    const content = genRes.response.text().trim();

    // Step 5️⃣: Parse AI JSON
    const itinerary = parseItineraryResponse(content);
    const enhancedItinerary = enhanceItineraryWithSources(itinerary, context);

    // Step 6️⃣: Enrich with external travel data
    console.log("🔗 Enriching itinerary with travel data...");
    let flights = [];
    let hotels = [];
    let weather = {};

    // ✈️ Flights (SkyScraper)
    try {
      const cleanCity = destination.trim().replace(/\s+/g, "").toLowerCase();

      const cityToIATAMap = {
        delhi: "DEL",
        mumbai: "BOM",
        bangalore: "BLR",
        hyderabad: "HYD",
        chennai: "MAA",
        kolkata: "CCU",
        paris: "CDG",
        dubai: "DXB",
        london: "LHR",
        newyork: "JFK",
        tokyo: "HND",
        singapore: "SIN",
        sydney: "SYD",
        toronto: "YYZ",
      };

      const destIATA =
        cityToIATAMap[cleanCity] ||
        (destination.length === 3 ? destination.toUpperCase() : "DXB");

      const originIATA = "DEL"; // later replace with nearest airport route

      // Call your own backend (Amadeus)
     const flightRes = await fetch(`${process.env.API_BASE_URL}/travel/flights/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from: originIATA,
          to: destIATA,
          departure: new Date().toISOString().split("T")[0],
          passengers: groupSize || 1
        }),
      });

      const flightJson = await flightRes.json();
      flights = flightJson.flights || [];


      console.log("✈️ Flights (Amadeus) added");
    } catch (err) {
      console.warn("⚠️ Flights fetch failed:", err.message);
    }


    try {
      hotels = await travelApiService.searchHotels({
        location: destination,
        checkIn: new Date().toISOString().split("T")[0],
        checkOut: new Date(Date.now() + days * 86400000)
          .toISOString()
          .split("T")[0],
        guests: groupSize || 1,
      });
      console.log("🏨 Hotels added");
    } catch (err) {
      console.warn("⚠️ Hotels fetch failed:", err.message);
    }

    try {
      weather = await travelApiService.getWeatherForecast({
        location: destination,
        days,
      });
      console.log("🌦 Weather added");
    } catch (err) {
      console.warn("⚠️ Weather fetch failed:", err.message);
    }

    const enforcedItinerary = forceBudgetUsage(enhancedItinerary.itinerary, budget);
    const budgetSummary = calculateBudgetSummary(enforcedItinerary, budget);

    // Step 7️⃣: Merge all data
    const itineraryToSend = Array.isArray(enforcedItinerary) && enforcedItinerary.length
      ? enforcedItinerary
      : (enhancedItinerary.itinerary || enhancedItinerary.days || []);

    const fullItinerary = {
      destination,
      duration: `${days} days`,
      traveler: {
        budget,
        style: travelStyle,
        interests: preferences,
        groupSize,
      },
      itinerary: itineraryToSend,
      daily_costs: budgetSummary.daily_costs,
      budget_used: budgetSummary.budget_used,
      budget_remaining: budgetSummary.budget_remaining,
      budget: generateBudgetBreakdown(budget, travelStyle),
      flights: Array.isArray(flights) ? flights : (flights?.flights || []),
      hotels: Array.isArray(hotels) ? hotels : (hotels?.hotels || []),
      weather: weather || {},
      tips: enhancedItinerary.tips || { general: "Respect local customs and stay hydrated." },
      transportation: enhancedItinerary.transportation || { local: "Taxis, metro, and buses available." },
      sources: enhancedItinerary.sources || [],
    };


    // Step 8️⃣: Respond
    console.log("✅ Itinerary generated successfully!");
    res.json({
      success: true,
      itinerary: fullItinerary,
      metadata: {
        generatedAt: new Date().toISOString(),
        preferences,
        budget,
        travelStyle,
        groupSize,
      },
    });
  } catch (error) {
    console.error("💥 AI itinerary generation error:", error.message);
    res.status(500).json({
      success: false,
      error: "Failed to generate itinerary",
      details: error.message,
      fallback: generateFallbackItinerary(req.body.destination, req.body.days),
    });
  }
});

// ==============================
// 💡 POST: Recommendations
// ==============================
router.post("/recommendations", async (req, res) => {
  try {
    const { preferences, destination } = req.body;

    const prompt = `Based on preferences: ${
      preferences?.join(", ") || "general travel"
    } and destination: ${destination || "any"}, provide 5 personalized travel tips.
Format JSON as: [{ "type": "", "title": "", "description": "", "confidence": 0.0 }].`;

    const genRes = await aiModel.generateContent(prompt);
    const recs = JSON.parse(genRes.response.text());

    res.json({ success: true, recommendations: recs });
  } catch (error) {
    console.error("❌ AI recommendations error:", error.message);
    res.status(500).json({
      success: false,
      error: "Failed to get recommendations",
    });
  }
});

// ==============================
// 🧩 Helper Functions
// ==============================
function buildSystemPrompt() {
  return `
You are an AI travel planner.

🎯 CORE RULE (MANDATORY):
You MUST create an itinerary that uses **90%–100% of the user's total budget**.

If the plan is too cheap:
- automatically upgrade hotels
- upgrade meals
- add paid activities
- add spa, wellness, adventure sports, guided tours, premium cultural experiences, shopping
- NEVER return a cheap itinerary

===========================
📌 BUDGET COMPUTATION RULES
===========================
- Compute a DAILY TARGET = totalBudget / days.
- Every day must stay within ±10% of this target.
- Total cost must be between **90% and 100% of the user's budget**.
- You must include a "budget_used" and "budget_remaining".
- You must include a "daily_costs" array.

===========================
📌 PER-DAY ITINERARY FORMAT
===========================
Each day MUST have:
- morning { activity, cost, duration, notes }
- afternoon { activity, cost, duration, notes }
- evening { activity, cost, duration, notes }

All costs MUST be in INR (₹). No USD.

===========================
📌 OUTPUT FORMAT (STRICT)
===========================
Return ONLY valid JSON:

{
  "itinerary": [],
  "daily_costs": [],
  "budget_used": 0,
  "budget_remaining": 0,
  "weather": {},
  "tips": {},
  "transportation": {},
  "sources": []
}
`;
}


function buildUserPrompt(destination, prefs, context) {
  const ctx =
    context?.length > 0
      ? context.map((c) => `${c.source}: ${c.content}`).join("\n\n")
      : "No local context available.";

  return `
Plan a ${prefs.days}-day trip to ${destination}.

TOTAL BUDGET = ₹${prefs.budget}
This MUST be used between **90% and 100%**.

Daily target = ₹${Math.floor(prefs.budget / prefs.days)}.

If spending is too low:
➡ Upgrade hotels
➡ Add more paid activities
➡ Add premium dining
➡ Add spa, adventure, cultural shows, guided tours
➡ Add local shopping

Interests: ${prefs.preferences.join(", ")}

RAG context:
${ctx}

Return strictly valid JSON as instructed.
`;
}
function forceBudgetUsage(itinerary, totalBudget) {
  if (!Array.isArray(itinerary)) return itinerary;

  let used = 0;

  // Calculate spending already generated by AI
  itinerary.forEach(day => {
    ["morning", "afternoon", "evening"].forEach(slot => {
      const block = day[slot];
      if (!block) return;

      const raw = String(block.cost || "0");
      const cost = parseInt(raw.replace(/[^\d]/g, "")) || 0;

      used += cost;
    });
  });

  const remaining = totalBudget - used;

  // If AI already spent ≥ 90% of the budget, keep as is
  if (used >= 0.9 * totalBudget) return itinerary;

  const extraPerDay = Math.floor(remaining / itinerary.length);

  // Upgrade each day's evening block
  return itinerary.map(day => {
    if (!day.evening) return day;

    const raw = String(day.evening.cost || "0");
    const oldCost = parseInt(raw.replace(/[^\d]/g, "")) || 0;

    day.evening.activity += " + Premium Upgrade";
    day.evening.cost = `₹${oldCost + extraPerDay}`;

    return day;
  });
}


function calculateBudgetSummary(itinerary, totalBudget) {
  if (!Array.isArray(itinerary) || !itinerary.length) {
    return { daily_costs: [], budget_used: 0, budget_remaining: totalBudget };
  }

  const dailyLimit = Math.floor(totalBudget / itinerary.length);
  const daily_costs = itinerary.map(day => {
    let dayTotal = 0;
    if (Array.isArray(day.schedule)) {
      day.schedule.forEach(s => {
        const c = parseInt((s.cost || "").toString().replace(/[^\d]/g, "")) || 0;
        dayTotal += c;
      });
    } else {
        ["morning","afternoon","evening"].forEach(slot => {
        const b = day[slot];
        if (!b) return;
        const c = parseInt((b.cost || "").toString().replace(/[^\d]/g, "")) || 0;
        dayTotal += c;
        });
      }
      return { day: day.day || 0, cost: dayTotal };
  });

  const budget_used = daily_costs.reduce((s, d) => s + d.cost, 0);
  const budget_remaining = Math.max(0, totalBudget - budget_used);

  return { daily_costs, budget_used, budget_remaining };
}    
function parseItineraryResponse(resp) {
  try {
    const match = resp.match(/\{[\s\S]*\}/);
    return JSON.parse(match ? match[0] : resp);
  } catch {
    return generateFallbackItinerary("Unknown", 5);
  }
}

function enhanceItineraryWithSources(itinerary, context) {
  return {
    ...itinerary,
    sources: context.map((c) => ({
      title: c.metadata?.title || "Travel Guide",
      url: c.metadata?.url || "#",
      source: c.source,
    })),
  };
}

function generateBudgetBreakdown(total, style = "balanced") {
  const splits = {
    budget: { accommodation: 0.3, food: 0.25, activities: 0.25, transportation: 0.15, misc: 0.05 },
    balanced: { accommodation: 0.35, food: 0.25, activities: 0.25, transportation: 0.1, misc: 0.05 },
    luxury: { accommodation: 0.5, food: 0.25, activities: 0.15, transportation: 0.05, misc: 0.05 },
    backpacker: { accommodation: 0.25, food: 0.25, activities: 0.3, transportation: 0.15, misc: 0.05 },
    family: { accommodation: 0.35, food: 0.25, activities: 0.2, transportation: 0.15, misc: 0.05 },
  }[style] || splits.balanced;

  const result = {};
  for (const [k, v] of Object.entries(splits))
    result[k] = `₹${(total * v).toFixed(0)}`;
  result.total = `₹${total}`;
  return result;
}

function generateFallbackItinerary(destination, days) {
  return {
    destination,
    duration: `${days} days`,
    traveler: {
      budget: 1000,
      style: "balanced",
      interests: ["sightseeing"],
      groupSize: 1,
    },
    itinerary: Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      description: `Explore ${destination}`,
      schedule: [
        {
          time: "Morning",
          activity: "City highlights tour",
          description: `Visit key attractions in ${destination}.`,
          duration: "3h",
          cost: "$20",
          transport: "Taxi",
        },
        {
          time: "Afternoon",
          activity: "Local food tasting",
          description: "Try authentic local cuisine.",
          duration: "2h",
          cost: "$15",
          transport: "Walk",
        },
        {
          time: "Evening",
          activity: "Night market visit",
          description: "Explore local crafts and street food.",
          duration: "3h",
          cost: "$25",
          transport: "Bus",
        },
      ],
    })),
    budget: generateBudgetBreakdown(1000),
    weather: {},
    tips: { general: "Respect local customs and stay hydrated." },
    transportation: { local: "Taxis, metro, and rental bikes available." },
  };
}

export default router;