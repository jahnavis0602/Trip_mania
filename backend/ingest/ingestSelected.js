import { ingestCity } from "./ingestCity.js";

const cities = [
  "Kuala Lumpur",
  "Doha",
  "Budapest"
];

async function run() {
  console.log("=========================================");
  console.log("🌍 Batch Ingestion Started");
  console.log("Cities:", cities.join(", "));
  console.log("=========================================\n");

  for (const city of cities) {
    console.log("=========================================");
    console.log(`🌆 Ingesting: ${city}`);
    console.log("=========================================\n");

    try {
      await ingestCity(city);
      console.log(`✅ Finished: ${city}\n`);
    } catch (err) {
      console.error(`❌ Error ingesting ${city}:`, err.message);
    }
  }

  console.log("\n🎉 Batch ingestion completed!");
  process.exit(0);
}

run();
