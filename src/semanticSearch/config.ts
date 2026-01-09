import dotenv from "dotenv";
import { pipeline } from "@xenova/transformers";
import { CloudClient } from "chromadb";

dotenv.config();

const maxChunkSize = 500; // maximum number of words per chunk
const minChunkSize = 20;

const maxParallelEmbedWorkers = 10;

const embeddingModel = "Xenova/all-MiniLM-L6-v2";

const chromaDbKey = process.env.chromadb_key || "";
const chromaTenant = process.env.chromadb_tenant || "";
const chromaDatabase = process.env.chromadb_database || "test_vector";
const chromaCollection = process.env.chromadb_collection || "weekly_docs";

const client = new CloudClient({
  apiKey: chromaDbKey,
  tenant: chromaTenant,
  database: chromaDatabase,
});

const collection = await client.getCollection({
  name: chromaCollection,
});

const embedder = await pipeline("feature-extraction", embeddingModel);

export {
  maxParallelEmbedWorkers,
  embedder,
  collection,
  maxChunkSize,
  minChunkSize
};
