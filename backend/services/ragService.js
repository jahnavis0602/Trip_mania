import dotenv from "dotenv";
dotenv.config();

import { Pinecone } from "@pinecone-database/pinecone";
import { pipeline } from "@xenova/transformers";
import crypto from "crypto";

// Generate stable IDs
const genId = (prefix = "vec") => `${prefix}-${crypto.randomBytes(8).toString("hex")}`;

class RAGService {
  constructor() {
    this.embedder = null;
    this.index = null;

    // Start async setup
    this.initialize();
  }

  async initialize() {
    console.log("🚀 Initializing RAG Service...");

    // Load free embedding model
    console.log("🧠 Loading MiniLM-L6-v2 embeddings (Xenova)...");
    this.embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    console.log("✅ Embedding model loaded.");

    // Initialize Pinecone
    await this.initializePinecone();
  }

  async initializePinecone() {
    try {
      console.log("🔗 Connecting to Pinecone...");

      this.pinecone = new Pinecone({
        apiKey: process.env.PINECONE_API_KEY,
      });

      this.index = this.pinecone.Index(process.env.PINECONE_INDEX_NAME);

      await this.index.describeIndexStats();
      console.log("✅ Pinecone ready.");
    } catch (err) {
      console.error("❌ Pinecone init failed:", err.message);
      this.index = null;
    }
  }

  // ============================ RETRIEVE ============================
  async retrieveContext(query) {
    if (!this.index) return this.getMockContext(query);
    if (!this.embedder) return this.getMockContext(query);

    try {
      const output = await this.embedder(query, {
        pooling: "mean",
        normalize: true,
      });

      const vector = Array.from(output.data);

      const result = await this.index.query({
        vector,
        topK: 5,
        includeMetadata: true,
      });
      console.log("📥 Pinecone RAG results:", JSON.stringify(result.matches, null, 2));

      return (result.matches || []).map((m) => ({
        content: m.metadata?.content || "",
        metadata: m.metadata,
        score: m.score,
      }));
    } catch (err) {
      console.error("❌ Context retrieval failed:", err.message);
      return this.getMockContext(query);
    }
  }

  // ============================ GENERATE JSON USING GEMINI ============================
  async generateJSON(userPrompt) {
    try {
      // 1) Retrieve RAG context (optional)
      const contextChunks = await this.retrieveContext(userPrompt);
      const contextText = contextChunks.map(c => c.content).join("\n\n");

      // 2) Build travel-specific prompt
      const prompt = `
  You are a travel assistant.

  Use the following context (if relevant):
  ${contextText}

  Task:
  Generate destination insights.

  Return ONLY valid JSON.
  No markdown, no comments, no extra text.

  STRUCTURE:
  {
    "bestTime": "",
    "costPerDay": 0,
    "popularity": 0,
    "similarPlaces": [],
    "attractions": "",
    "tips": "",
    "budgetBreakdown": "",
    "experiences": ""
  }

  User query: ${userPrompt}
      `;

      // 3) Use Gemini (same as your itinerary backend)
      const ai = global.geminiModel; // MUST be registered in server.js
      const result = await ai.generateContent(prompt);

      const text = result.response.text().trim();

      // Clean JSON
      const cleaned = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      let parsed;

      try {
        parsed = JSON.parse(cleaned);
      } catch (err) {
        console.warn("⚠️ Gemini returned invalid JSON, attempting recovery...");
        parsed = this.safeParseJSON(cleaned);
      }

      return {
        bestTime: parsed.bestTime || "Anytime",
        costPerDay: parsed.costPerDay || 0,
        popularity: parsed.popularity || 0,
        similarPlaces: parsed.similarPlaces || [],
        attractions: parsed.attractions || "",
        tips: parsed.tips || "",
        budgetBreakdown: parsed.budgetBreakdown || "",
        experiences: parsed.experiences || ""
      };

    } catch (err) {
      console.error("❌ generateJSON FAILED:", err);

      return {
        bestTime: "Anytime",
        costPerDay: 0,
        popularity: 0,
        similarPlaces: [],
        attractions: "",
        tips: "",
        budgetBreakdown: "",
        experiences: ""
      };
    }
  }

  // ============================ INGEST ============================
  async ingestTravelContent(documents) {
    if (!this.index) {
      console.warn("⚠️ Skipping ingestion — Pinecone missing.");
      return;
    }

    try {
      const chunks = this.chunkDocuments(documents);
      console.log(`📌 Total chunks: ${chunks.length}`);

      const BATCH_SIZE = 40;

      for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
        const batch = chunks.slice(i, i + BATCH_SIZE);

        const embeddings = [];
        for (const c of batch) {
          const out = await this.embedder(c.pageContent, {
            pooling: "mean",
            normalize: true,
          });
          embeddings.push(Array.from(out.data));
        }

        const vectors = embeddings.map((values, idx) => ({
          id: genId("chunk"),
          values,
          metadata: batch[idx].metadata,
        }));

        await this.index.upsert(vectors);

        console.log(`✅ Batch ${Math.floor(i / BATCH_SIZE) + 1} uploaded`);
      }

      console.log("🎉 Ingestion success");
    } catch (err) {
      console.error("❌ Ingestion failed:", err.message);
    }
  }

  // ============================ CHUNKING ============================
  chunkDocuments(docs) {
    const out = [];
    const size = 600;
    const overlap = 100;

    for (const doc of docs) {
      const text = doc.content || "";

      for (let i = 0; i < text.length; i += size - overlap) {
        out.push({
          pageContent: text.slice(i, i + size),
          metadata: { ...doc.metadata, content: text },
        });
      }
    }

    return out;
  }

  getMockContext(query) {
    return [
      {
        content: `Mock context for: ${query}`,
        metadata: {},
      },
    ];
  }
}

export const ragService = new RAGService();
