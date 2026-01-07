// backend/routes/travel.js
import express from "express";
import _fetch from "node-fetch";
const fetch = (url, options) => _fetch(url, options);
import dotenv from "dotenv";
import axios from "axios";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getWeatherForecast } from "../services/openMeteoWeather.js";
import Amadeus from "amadeus";
dotenv.config();

const amadeus = new Amadeus({
  clientId: process.env.AMADEUS_CLIENT_ID,
  clientSecret: process.env.AMADEUS_CLIENT_SECRET,
});

const router = express.Router();

/* -------------------------------------------------------------------------- */
/* 🔑 ENV Variables                                                           */
/* -------------------------------------------------------------------------- */
const {
  AMADEUS_API_KEY,
  AMADEUS_API_SECRET,
  GEOAPIFY_API_KEY,
  OPENWEATHER_API_KEY,
  UNSPLASH_ACCESS_KEY,
  GOOGLE_API_KEY,
  GENAI_MODEL
} = process.env;

/* -------------------------------------------------------------------------- */
/* 🤖 GenAI Setup                                           */
/* -------------------------------------------------------------------------- */
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: process.env.GENAI_MODEL });

/* ----------------------------------------------------
   Airline Codes → Full Names
---------------------------------------------------- */
const airlineNames = {
  AA: "American Airlines",
  AC: "Air Canada",
  AF: "Air France",
  AI: "Air India",
  AY: "Finnair",
  BA: "British Airways",
  BR: "EVA Air",
  CX: "Cathay Pacific",
  DL: "Delta Air Lines",
  EK: "Emirates",
  EY: "Etihad Airways",
  FZ: "FlyDubai",
  FI: "Icelandair",
  GF: "Gulf Air",
  J2: "Azerbaijan Airlines",
  JL: "Japan Airlines",
  KL: "KLM Royal Dutch Airlines",
  LH: "Lufthansa",
  ME: "Middle East Airlines",
  MH: "Malaysia Airlines",
  NZ: "Air New Zealand",
  QF: "Qantas",
  QR: "Qatar Airways",
  SG: "SpiceJet",
  SQ: "Singapore Airlines",
  TK: "Turkish Airlines",
  UL: "SriLankan Airlines",
  UA: "United Airlines",
  VS: "Virgin Atlantic",
  XY: "Flynas"
};

/* -------------------------------------------------------------------------- */
/* 🌐 Safe Fetch Helper                                                       */
/* -------------------------------------------------------------------------- */
async function safeFetch(url, options = {}) {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        ...options.headers
      }
    });

    const text = await res.text();

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }

    if (!res.ok) {
      console.error("❌ Fetch failed:", res.status, data);
      throw new Error(
        data?.error_description || data?.message || `Fetch failed (${res.status})`
      );
    }

    return data;
  } catch (err) {
    console.error("❌ safeFetch error:", err);
    throw err;
  }
}

/* -------------------------------------------------------------------------- */
/* 🏨 Enhanced Hotels Search (Geoapify + Unsplash + Stars + Distance + Type) */
/* -------------------------------------------------------------------------- */
router.post("/hotels/search", async (req, res) => {
  try {
    const { location } = req.body;
    if (!location)
      return res.status(400).json({ error: "Location is required" });

    /* ----------------------------- 1️⃣ Get Coordinates ----------------------------- */
    const geoUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
      location
    )}&apiKey=${GEOAPIFY_API_KEY}`;

    const geo = await safeFetch(geoUrl);
    if (!geo?.features?.length) {
      return res.json({ hotels: [], message: "Location not found" });
    }

    const cityLat = geo.features[0].properties.lat;
    const cityLon = geo.features[0].properties.lon;

    /* ----------------------------- 2️⃣ Get Nearby Hotels ---------------------------- */
    const placesUrl = `https://api.geoapify.com/v2/places?categories=accommodation.hotel&filter=circle:${cityLon},${cityLat},5000&limit=15&apiKey=${GEOAPIFY_API_KEY}`;

    const places = await safeFetch(placesUrl);
    let hotels = places?.features || [];

    /* -------------------------- 3️⃣ Normalize Hotel Data --------------------------- */
    hotels = hotels.map((h) => {
      const p = h.properties;

      // ⭐ Rating conversion
      const stars =
        p.rank >= 4.5 ? 5 :
        p.rank >= 3.5 ? 4 :
        p.rank >= 2.5 ? 3 :
        2;

      // 💰 Generate price based on stars
      const price =
        stars === 5 ? 250 + Math.floor(Math.random() * 150) :
        stars === 4 ? 150 + Math.floor(Math.random() * 100) :
        stars === 3 ? 80 + Math.floor(Math.random() * 60) :
        50 + Math.floor(Math.random() * 40);

      // 🏙️ Distance from center (Haversine)
      const distKm = haversine(cityLat, cityLon, p.lat, p.lon);

      // 🏢 Hotel Type
      const classifiers = p.classifiers?.map((c) => c.type) || [];
      const type =
        classifiers.includes("resort") ? "Resort" :
        classifiers.includes("business") ? "Business Hotel" :
        classifiers.includes("motel") ? "Motel" :
        "Hotel";

      return {
        id: p.place_id,
        name: p.name || "Unnamed Hotel",
        stars,
        rating: p.rank || null,
        price,
        type,
        amenities: classifiers.slice(0, 6),
        distanceKm: Number(distKm.toFixed(2)),
        latitude: p.lat,
        longitude: p.lon,
      };
    });

    /* ----------------------- 4️⃣ Attach Unsplash Images (10 images) ---------------------- */
    if (UNSPLASH_ACCESS_KEY) {
      const imgRes = await safeFetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
          location + " hotel"
        )}&per_page=10&orientation=landscape&client_id=${UNSPLASH_ACCESS_KEY}`
      );

      const images = imgRes?.results?.map((i) => i.urls?.regular) || [];

      hotels = hotels.map((h, i) => ({
        ...h,
        imageUrl: images.length ? images[i % images.length] : null,
      }));
    }

    /* ----------------------------- Send final hotels list ---------------------------- */
    res.json({ hotels });
  } catch (err) {
    console.error("❌ Enhanced Hotels error:", err.message);
    res.status(500).json({ error: "Failed to fetch hotels" });
  }
});

/* -------------------------------- Helper: Distance ------------------------------- */
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

/* -------------------------------------------------------------------------- */
/* ☁️ Weather Forecast (Open-Meteo — No API key needed)                        */
/* -------------------------------------------------------------------------- */
router.post("/weather/forecast", async (req, res) => {
  console.log("🔥 WEATHER ROUTE TRIGGERED", req.body);

  try {
    const { location, days = 5 } = req.body;

    if (!location) {
      return res.status(400).json({ error: "Missing location" });
    }

    // Use the backend service function!
    const result = await getWeatherForecast({ location, days });

    if (result.error) {
      return res.status(500).json({ error: result.error });
    }

    return res.json(result);

  } catch (err) {
    console.error("❌ Weather route error:", err);
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});

/* -------------------------------------------------------------------------- */
/* 🧭 AI Itinerary Generator (via OpenRouter/OpenAI)                          */
/* -------------------------------------------------------------------------- */
router.post("/itinerary", async (req, res) => {
  try {
    const { destination, days = 3, budget = "medium" } = req.body;
    if (!destination) return res.status(400).json({ error: "Missing destination" });

    console.log(`🧭 Generating itinerary for ${destination} (${days} days)`);

    const prompt = `
      Plan a ${days}-day trip to ${destination} for a ${budget}-budget traveler.
      Include daily morning, afternoon, and evening activities with descriptions and estimated costs.
      Return a valid JSON object with this format:
      {
        "destination": "${destination}",
        "days": [
          { "day": 1, "segments": [
            { "time": "Morning", "activity": "...", "description": "...", "cost": 50 }
          ]}
        ],
        "totalCostEstimate": 600
      }
    `;

    const aiRes = await model.generateContent(prompt);


    const content = aiRes.response.text();
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Invalid AI response format");

    const itinerary = JSON.parse(jsonMatch[0]);
    console.log("✅ Itinerary generated successfully!");
    res.json(itinerary);
  } catch (err) {
    console.error("❌ Itinerary generation failed:", err.message);
    res.status(500).json({ error: "Failed to generate itinerary" });
  }
});

/* -------------------------------------------------------------------------- */
/* 🌍 Place Search (Geoapify + Unsplash)                                      */
/* -------------------------------------------------------------------------- */
router.post("/places/search", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: "Query is required" });

    const geoData = await safeFetch(
      `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
        query
      )}&apiKey=${GEOAPIFY_API_KEY}`
    );

    let places =
      geoData?.features?.map((f) => ({
        id: f.properties.place_id,
        name: f.properties.address_line1,
        formatted: f.properties.formatted,
        lat: f.properties.lat,
        lon: f.properties.lon,
      })) || [];

    if (UNSPLASH_ACCESS_KEY && places.length) {
      const imgData = await safeFetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
          query
        )}&client_id=${UNSPLASH_ACCESS_KEY}`
      );
      const images = imgData?.results?.map((img) => img.urls?.regular);
      places = places.map((p, i) => ({ ...p, image: images?.[i % images.length] }));
    }

    res.json({ places });
  } catch (err) {
    console.error("❌ Places search error:", err.message);
    res.status(500).json({ error: "Failed to fetch places" });
  }
});


/* --------------------------------------------------
   ✈️ REAL FLIGHTS VIA AMADEUS API
-------------------------------------------------- */

router.post("/flights/search", async (req, res) => {
  try {
    const { from, to, departure } = req.body;

    const requestBody = {
      originDestinations: [
        {
          id: "1",
          originLocationCode: from,
          destinationLocationCode: to,
          departureDateTimeRange: { date: departure }
        }
      ],
      travelers: [{ id: "1", travelerType: "ADULT" }],
      sources: ["GDS"],
      searchCriteria: { maxFlightOffers: 20 }
    };

    const response = await amadeus.shopping.flightOffersSearch.post(
      JSON.stringify(requestBody)
    );

    const offers = response.data;

    const flights = offers.map((offer, i) => {
      const itinerary = offer.itineraries[0];
      const segments = itinerary.segments;

      const firstSeg = segments[0];
      const lastSeg = segments[segments.length - 1];

      return {
        id: i + 1,
        airline: airlineNames[firstSeg.carrierCode] || firstSeg.carrierCode,
        from: firstSeg.departure.iataCode,
        to: lastSeg.arrival.iataCode,
        departure_time: firstSeg.departure.at,
        arrival_time: lastSeg.arrival.at,
        duration: itinerary.duration,
        price: offer.price.total,
        currency: offer.price.currency
      };
    });

    res.json({ flights });
  } catch (error) {
    console.error("Amadeus error:", error.response?.data || error);
    res.status(500).json({ flights: [], error: "Flight search failed" });
  }
});

/* --------------------------------------------------
   ✈️ Nearest Airport Based on User Coordinates
--------------------------------------------------- */
router.post("/nearest-airport", async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: "Missing coordinates" });
    }

    const API_KEY = process.env.AVIATIONSTACK_API_KEY;

    if (!API_KEY) {
      return res.status(500).json({ error: "Missing AviationStack key" });
    }

    const url = `http://api.aviationstack.com/v1/airports?access_key=${API_KEY}&lat=${latitude}&lon=${longitude}&limit=1`;

    const response = await fetch(url);
    const data = await response.json();

    if (!data?.data?.length) {
      return res.json({ iata: "DEL" }); // fallback
    }

    const airport = data.data[0];

    return res.json({
      success: true,
      iata: airport.iata_code || "DEL",
      name: airport.airport_name,
      distance: airport.distance,
    });

  } catch (err) {
    console.error("Nearest airport error:", err);
    return res.json({ success: false, iata: "DEL" });
  }
});

/* --------------------------------------------------
   🎯 FIXED Destination Airport Resolver (Geoapify + AviationStack)
--------------------------------------------------- */
router.post("/destination-airport", async (req, res) => {
  try {
    const { city } = req.body;
    if (!city) return res.status(400).json({ error: "City required" });

    const API_KEY = process.env.AVIATIONSTACK_API_KEY;
    const GEO_KEY = process.env.GEOAPIFY_API_KEY;

    // 1️⃣ Get City Coordinates from Geoapify
    const geoUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
      city
    )}&apiKey=${GEO_KEY}`;

    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();

    if (!geoData?.features?.length) {
      return res.json({ iata: null });
    }

    const lat = geoData.features[0].properties.lat;
    const lon = geoData.features[0].properties.lon;

    // 2️⃣ Get Airports Near the Coordinates
    const airportUrl = `http://api.aviationstack.com/v1/airports?access_key=${API_KEY}&lat=${lat}&lon=${lon}&limit=1`;

    const airRes = await fetch(airportUrl);
    const airData = await airRes.json();

    if (!airData?.data?.length) return res.json({ iata: null });

    const airport = airData.data[0];

    return res.json({
      success: true,
      iata: airport.iata_code || null,
      name: airport.airport_name || null,
      country: airport.country_name || null,
    });

  } catch (err) {
    console.error("Destination airport lookup failed:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
