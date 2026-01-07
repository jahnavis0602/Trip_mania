import cron from "node-cron";
import { ingestCity } from "../ingest/ingestCity.js";

export function startWeeklyIngest() {
  console.log("🕒 Weekly ingestion enabled (Every Monday @ 3AM)");

  cron.schedule("0 3 * * 1", async () => {
    console.log("🔄 Weekly ingestion triggered");
    await ingestCity("Paris");
  });
}
