// ingest/ingestInternational.js

import { ingestCity } from "./ingestCity.js";

const INTERNATIONAL_CITIES = [
  // 🌏 ASIA
  "Singapore",
  "Bangkok",
  "Pattaya",
  "Bali",               // Denpasar (no need to specify, Geoapify resolves)
  "Kuala Lumpur",
  "Tokyo",
  "Kyoto",
  "Seoul",
  "Hong Kong",
  "Dubai",
  "Abu Dhabi",
  "Doha",

  // 🌍 EUROPE
  "Paris",
  "London",
  "Rome",
  "Milan",
  "Barcelona",
  "Madrid",
  "Amsterdam",
  "Berlin",
  "Vienna",
  "Zurich",
  "Prague",
  "Budapest",
  "Athens",

  // 🇺🇸 NORTH AMERICA
  "New York",
  "Los Angeles",
  "San Francisco",
  "Chicago",
  "Miami",
  "Las Vegas",
  "Toronto",
  "Vancouver",

  // 🇦🇺 AUSTRALIA
  "Sydney",
  "Melbourne",
  "Brisbane"
];

async function runBatchIngestion() {
  console.log("🌎 Starting ingestion for ALL INTERNATIONAL CITIES...");
  console.log("Total Cities:", INTERNATIONAL_CITIES.length);
  console.log("---------------------------------------------------");

  for (const city of INTERNATIONAL_CITIES) {
    console.log(`\n==============================`);
    console.log(`🌆 Ingesting: ${city}`);
    console.log(`==============================\n`);
    
    try {
      await ingestCity(city);
      console.log(`✅ Finished: ${city}`);
    } catch (err) {
      console.error(`❌ Error ingesting ${city}:`, err.message);
    }
  }

  console.log("\n🎉🎉 ALL INTERNATIONAL CITIES INGESTED SUCCESSFULLY 🎉🎉\n");
}

// Run directly via: node ingest/ingestInternational.js
if (process.argv[1].endsWith("ingestInternational.js")) {
  runBatchIngestion();
}
