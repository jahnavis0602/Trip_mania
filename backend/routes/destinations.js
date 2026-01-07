// backend/routes/destinations.js
import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const router = express.Router();

const { GEOAPIFY_API_KEY, UNSPLASH_ACCESS_KEY } = process.env;

/* -------------------------------------------------------------
   Helper: Safe JSON fetch with readable error handling
-------------------------------------------------------------- */
async function safeFetchJson(url, options = {}) {
  const res = await fetch(url, options);
  const txt = await res.text();

  try {
    const json = JSON.parse(txt);
    if (!res.ok) {
      const err = new Error("Fetch JSON error");
      err.status = res.status;
      err.body = json;
      throw err;
    }
    return json;
  } catch (e) {
    if (!res.ok) {
      const err = new Error("Fetch (non-JSON) error");
      err.status = res.status;
      err.body = txt;
      throw err;
    }
    return txt; // return raw text if no JSON
  }
}

/* -------------------------------------------------------------
   ROUTES
-------------------------------------------------------------- */

// GET /api/travel/places/search?query=Paris
router.get("/search", async (req, res) => {
  try {
    const q = (req.query.query || "").trim();
    if (!q) return res.status(400).json({ success: false, error: "Query required" });

    const places = await fetchPlaces(q);
    res.json({ success: true, places });
  } catch (err) {
    console.error("GET /places/search error:", err);
    res.status(err.status || 500).json({ success: false, error: err.message || "Failed" });
  }
});

// POST /api/travel/places/search
router.post("/search", async (req, res) => {
  try {
    const q = (req.body?.query || "").trim();
    if (!q) return res.status(400).json({ success: false, error: "Query required in body" });

    const places = await fetchPlaces(q);
    res.json({ success: true, places });
  } catch (err) {
    console.error("POST /places/search error:", err);
    res.status(err.status || 500).json({ success: false, error: err.message || "Failed" });
  }
});

/* -------------------------------------------------------------
   MAIN LOGIC — Fetch Geoapify + Unsplash + AI Insights
-------------------------------------------------------------- */
async function fetchPlaces(query) {
  let places = [];

  /* -------------------------------------------------
     1) GEOAPIFY Geocode Search
  -------------------------------------------------- */
  if (GEOAPIFY_API_KEY) {
    const geoURL = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(
      query
    )}&limit=8&apiKey=${GEOAPIFY_API_KEY}`;

    const geoData = await safeFetchJson(geoURL);

    if (geoData?.features?.length) {
      places = geoData.features.map((f) => {
        const p = f.properties;
        return {
          id: p.place_id || `${p.lat}_${p.lon}`,
          name: p.name || p.formatted || query,
          address: p.formatted || "",
          country: p.country || "",
          city: p.city || p.county || "",
          lat: p.lat,
          lon: p.lon,

          // Default placeholders (AI will replace)
          best_time: "Anytime",
          price_range: "₹1500–₹5000 per day",
          popularity: Math.floor(Math.random() * 40) + 60, // 60–100
          rating: (Math.random() * 1.2 + 3.8).toFixed(1),

          // fallback map
          mapUrl:
            p.lat && p.lon
              ? `https://maps.geoapify.com/v1/staticmap?style=osm-carto&width=800&height=450&center=lonlat:${p.lon},${p.lat}&zoom=13&marker=lonlat:${p.lon},${p.lat};color:%23ff0000;size:medium&apiKey=${GEOAPIFY_API_KEY}`
              : null,

          imageUrl: null, // filled from Unsplash
        };
      });
    }
  }

  /* -------------------------------------------------
     2) UNSPLASH IMAGES
  -------------------------------------------------- */
  if (UNSPLASH_ACCESS_KEY && places.length > 0) {
    try {
      const unsplashURL = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
        query
      )}&orientation=landscape&per_page=${Math.max(places.length, 6)}&client_id=${UNSPLASH_ACCESS_KEY}`;

      const imgData = await safeFetchJson(unsplashURL);
      const imgs = imgData?.results?.map((r) => r.urls?.regular) || [];

      places = places.map((p, i) => ({
        ...p,
        imageUrl: imgs[i] || imgs[0] || null,
      }));
    } catch (err) {
      console.warn("Unsplash image fetch failed:", err);
    }
  }

  /* -------------------------------------------------
     3) Fallback: Unsplash-only places if Geoapify empty
  -------------------------------------------------- */
  if (places.length === 0 && UNSPLASH_ACCESS_KEY) {
    try {
      const unsplashURL = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
        query
      )}&orientation=landscape&per_page=6&client_id=${UNSPLASH_ACCESS_KEY}`;

      const imgData = await safeFetchJson(unsplashURL);

      places = (imgData.results || []).map((r, i) => ({
        id: r.id || `unsplash-${i}`,
        name: query,
        address: "",
        country: "",
        city: "",
        lat: null,
        lon: null,
        imageUrl: r.urls?.regular || null,
        mapUrl: null,
      }));
    } catch (e) {
      console.warn("Unsplash fallback failed:", e);
    }
  }

  /* -------------------------------------------------
     4) AI INSIGHTS (RAG)
  -------------------------------------------------- */
  try {
    const aiRes = await fetch("http://localhost:3001/api/rag/destination-insights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });

    const ai = await aiRes.json();
    console.log("AI Insights:", ai);

    places = places.map((p) => ({
      ...p,

      // Replace defaults with AI data
      best_time: ai.bestTime || p.best_time,
      price_range: ai.costPerDay
        ? `₹${ai.costPerDay} per day`
        : p.price_range,

      popularity: ai.popularity || p.popularity,

      attractions: ai.attractions || "",
      tips: ai.tips || "",
      experiences: ai.experiences || "",
      budget_breakdown: ai.budgetBreakdown || "",
      similarPlaces: ai.similarPlaces || [],
    }));
  } catch (err) {
    console.warn("RAG AI insights failed:", err);
  }

  return places;
}

export default router;
