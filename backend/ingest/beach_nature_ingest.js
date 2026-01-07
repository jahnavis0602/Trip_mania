// ingest/beach_nature_ingest.js
import { ingestCity } from "./ingestCity.js";

const BEACH_AND_NATURE = [
  // 🌴 Beach Destinations
  "Maldives",
  "Male",
  "Mauritius",
  "Phuket",
  "Krabi",
  "Honolulu",
  "Hawaii",
  "Santorini",
  "Cancun",

  // 🏔 Hill Stations & Nature
  "Interlaken",
  "Zermatt",
  "Lucerne",
  "Banff",
  "Queenstown",
  "Kathmandu",
  "Pokhara",
  "Ladakh",
  "Manali",
  "Gangtok"
];

async function runBatchIngestion() {
  console.log("==============================================");
  console.log("🌍 Starting Batch Ingestion: Beach & Nature Cities");
  console.log("==============================================\n");

  for (const city of BEACH_AND_NATURE) {
    console.log(`\n==============================`);
    console.log(`🌆 Ingesting: ${city}`);
    console.log(`==============================`);

    try {
      await ingestCity(city);
      console.log(`✅ Finished: ${city}`);
    } catch (err) {
      console.error(`❌ Error while ingesting ${city}:`, err.message);
    }

    // Small delay to avoid API rate limits
    await new Promise(res => setTimeout(res, 1500));
  }

  console.log("\n🎉 All Beach & Nature destinations ingested!");
}

runBatchIngestion();
