import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

const GEO_KEY = process.env.GEOAPIFY_API_KEY;

const HEADERS = {
  "User-Agent": "TravelRAGBot/1.0",
  "Accept": "application/json"
};

/**
 * ⭐ Updated Geoapify categories
 * All categories are VERIFIED from the allowed list returned by Geoapify.
 *
 * ❌ Removed unsupported:
 *    - natural.park
 *    - natural.viewpoint
 *
 * ⭐ New safe replacements:
 *    - Parks → leisure.park, leisure.park.garden, leisure.park.nature_reserve
 *    - Viewpoints → tourism.attraction.viewpoint (VALID)
 */

const CATEGORY_MAP = {
  attraction: [
    "entertainment.culture.gallery",
    "entertainment.museum",
    "entertainment.zoo",
    "entertainment.aquarium",
    "tourism.attraction.viewpoint"     // VALID viewpoint category
  ],

  restaurant: ["catering.restaurant"],

  cafe: ["catering.cafe"],

  museum: ["entertainment.museum"],

  park: [
    "leisure.park",
    "leisure.park.garden",
    "leisure.park.nature_reserve"
  ],

  hotel: ["accommodation.hotel"],

  nightlife: [
    "adult.nightclub",
    "catering.bar",
    "catering.pub"
  ],

  viewpoint: [
    "tourism.attraction.viewpoint"  // replaces invalid natural.viewpoint
  ]
};


export async function fetchPlacesNear(city) {
  if (!GEO_KEY) {
    console.warn("❌ Missing GEOAPIFY_API_KEY");
    return [];
  }

  //---------------------------------------------------------
  // 1️⃣ Geocode City
  //---------------------------------------------------------
  let geo;
  try {
    geo = await axios.get("https://api.geoapify.com/v1/geocode/search", {
      params: { text: city, apiKey: GEO_KEY, limit: 1 },
      headers: HEADERS
    });
  } catch (err) {
    console.warn("❌ Geoapify geocode failed:", err.response?.data || err.message);
    return [];
  }

  const feature = geo.data?.features?.[0];
  if (!feature) {
    console.warn("❌ Geoapify geocode returned no results");
    return [];
  }

  const lat = feature.properties.lat;
  const lon = feature.properties.lon;

  //---------------------------------------------------------
  // 2️⃣ Fetch places (all VALID categories)
  //---------------------------------------------------------
  const results = [];

  for (const [key, categories] of Object.entries(CATEGORY_MAP)) {
    for (const cat of categories) {
      try {
        const res = await axios.get("https://api.geoapify.com/v2/places", {
          params: {
            categories: cat,
            filter: `circle:${lon},${lat},8000`,
            apiKey: GEO_KEY,
            limit: 30
          },
          headers: HEADERS
        });

        for (const f of res.data.features || []) {
          const p = f.properties;

          results.push({
            source: "geoapify",
            title: p.name || "Unknown",
            url: p.website || "",
            content: `${p.name}\n${p.formatted || ""}`,
            metadata: {
              lat: p.lat,
              lon: p.lon,
              category: cat,
              type: key
            }
          });
        }
      } catch (err) {
        console.warn(
          `⚠️ Geoapify category failed (${cat}):`,
          err.response?.data?.message || err.message
        );
      }
    }
  }

  console.log(`📌 Geoapify returned ${results.length} places for ${city}`);
  return results;
}
