import { fetchWikipediaArticle } from "../fetchers/wikipedia.js";
import { fetchWikivoyagePage } from "../fetchers/wikivoyage.js";
import { fetchPlacesNear } from "../fetchers/geoapify.js";
import { ragService } from "../services/ragService.js";

// Hard limit to avoid 4MB Pinecone errors
const MAX_CONTENT_LENGTH = 15000;

const safeTrim = (text) => {
  if (!text) return "";
  return text.length > MAX_CONTENT_LENGTH
    ? text.slice(0, MAX_CONTENT_LENGTH) + "\n\n[TRIMMED]"
    : text;
};

export async function ingestCity(city) {
  console.log(`🚀 Starting ingestion for ${city}`);

  let documents = [];

  // ---------------------------------
  // 1️⃣ Wikipedia
  // ---------------------------------
  const wiki = await fetchWikipediaArticle(city);
  if (wiki) {
    documents.push({
      content: safeTrim(wiki.content),
      metadata: {
        title: wiki.title,
        source: "wikipedia",
        url: wiki.url,
        city,
      },
    });
  }

  // ---------------------------------
  // 2️⃣ Wikivoyage
  // ---------------------------------
  const voy = await fetchWikivoyagePage(city);
  if (voy) {
    documents.push({
      content: safeTrim(voy.content),
      metadata: {
        title: voy.title,
        source: "wikivoyage",
        url: voy.url,
        city,
      },
    });
  }

  // ---------------------------------
  // 3️⃣ Geoapify (Places Near City)
  // ---------------------------------
  const places = await fetchPlacesNear(city);

  for (const p of places) {
    documents.push({
      content: safeTrim(p.content),
      metadata: {
        title: p.title,
        source: "geoapify",
        url: p.url,
        city,
        ...p.metadata,
      },
    });
  }

  // ---------------------------------
  // 4️⃣ Remove duplicates by: source + title
  // ---------------------------------
  const dedup = new Map();

  documents = documents.filter((doc) => {
    const title = doc.metadata.title || "unknown";
    const src = doc.metadata.source;
    const key = `${src}-${title}`.toLowerCase();

    if (dedup.has(key)) return false;
    dedup.set(key, true);
    return true;
  });

  console.log(`📦 Final doc count (after dedupe): ${documents.length}`);

  // ---------------------------------
  // 5️⃣ Send to ragService for ingestion
  // ---------------------------------
  await ragService.ingestTravelContent(documents);

  console.log("✅ Ingestion completed");
}

// ---------------------------------
// Allow CLI execution
// node ingest/ingestCity.js Paris
// ---------------------------------
if (process.argv[1].endsWith("ingestCity.js")) {
  const city = process.argv[2] || "Paris";

  ingestCity(city)
    .then(() => {
      console.log("🎉 Ingestion finished!");
      process.exit(0);
    })
    .catch((err) => {
      console.error("❌ Ingestion failed:", err);
      process.exit(1);
    });
}
