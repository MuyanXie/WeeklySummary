import { collection, embedder } from "./config";

const searchDB = async (query: string, topK: number, metadataConstraints?: Record<string, any>) => {
    const queryEmbeddingOutput = await embedder(query, { pooling: "mean", normalize: true });
    const queryEmbedding = Array.from(queryEmbeddingOutput.data);
  
    const results = await collection.query({
      queryEmbeddings: [queryEmbedding],
      nResults: topK,
      where: metadataConstraints,
    });
  
    return results;
};

export { searchDB };