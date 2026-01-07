import { ingestCity } from "./ingestCity.js";

const cities = [
  "Delhi",
  "Mumbai",
  "Bengaluru",
  "Chennai",
  "Hyderabad",
  "Kolkata",
  "Jaipur",
  "Udaipur",
  "Agra",
  "Goa",
  "Varanasi",
  "Amritsar",
  "Rishikesh",
  "Mysuru",
  "Coorg",
  "Ooty",
  "Munnar",
  "Kochi",
  "Pune",
  "Guwahati",
  "Shillong",
  "Pondicherry"
];

async function run() {
  console.log("🚀 Starting bulk ingestion for Indian cities…");

  for (const city of cities) {
    console.log(`\n------------------------------------`);
    console.log(`🌆 Ingesting: ${city}`);
    
    try {
      await ingestCity(city);
      console.log(`✅ Successfully ingested: ${city}`);
    } catch (err) {
      console.error(`❌ Failed ingesting ${city}:`, err.message);
    }
  }

  console.log("\n🎉 Bulk ingestion completed!");
  process.exit(0);
}

run();
