import { Pinecone } from "@pinecone-database/pinecone";
import dotenv from "dotenv";
dotenv.config();

async function test() {
  console.log("🔍 Testing Pinecone API key...");

  try {
    const client = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
      environment: process.env.PINECONE_ENVIRONMENT, // REQUIRED
    });

    const response = await client.controller.whoami();
    console.log("✅ Pinecone WHOAMI response:");
    console.log(response);

  } catch (err) {
    console.error("❌ Pinecone API test failed:");
    console.error(err.message);
    console.error(err.response?.data);
  }
}

test();
