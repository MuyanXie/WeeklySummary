import type { Metadata } from "chromadb";
import { collection, embedder, maxParallelEmbedWorkers } from "./config";

import debounce from "lodash/debounce";

import { createHash } from "crypto";

function md5(input: string): string {
  return createHash("md5").update(input, "utf8").digest("hex");
}

let chunksQueue: { chunk: string; metadata?: Record<string, any> }[] = [];
let requestInFlight = new Set<Promise<unknown>>();

async function batchAddChunk(
  chunks: { chunk: string; metadata?: Record<string, any> }[]
) {
//   console.debug(
//     `Embedding and adding ${chunks.length} chunks to the database...`
//   );
  const embedPromises = chunks.map(({ chunk }) =>
    embedder(chunk, { pooling: "mean", normalize: true })
  );
  const embeddings = await Promise.all(embedPromises);

  await collection.upsert({
    documents: chunks.map(({ chunk }) => chunk),
    embeddings: embeddings.map((output) => Array.from(output.data)),
    metadatas: chunks
      .map(({ metadata }) => {
        if (!metadata) return undefined;
        const converted: Record<string, any> = {};
        for (const [key, value] of Object.entries(metadata)) {
          converted[key] = value instanceof Date ? value.getTime() : value;
        }
        return converted as Metadata;
      })
      .filter((m) => m !== undefined),
    ids: chunks.map(({ chunk }) => md5(chunk)),
  });
}

const debouncedBatchAddChunk = debounce(() => {
  const chunksToAdd = chunksQueue.slice();
  chunksQueue = [];
  const promise = batchAddChunk(chunksToAdd);
  requestInFlight.add(promise);
  promise.finally(() => requestInFlight.delete(promise));
}, 100);

function addChunk(chunk: string, metadata?: Record<string, any>) {
  if (metadata === undefined) {
    console.error("Metadata is undefined for chunk:", chunk);
  }
  chunksQueue.push({ chunk, metadata });
  if (chunksQueue.length >= maxParallelEmbedWorkers) {
    debouncedBatchAddChunk.cancel();
    const chunksToAdd = chunksQueue.slice();
    chunksQueue = [];
    const promise = batchAddChunk(chunksToAdd);
    requestInFlight.add(promise);
    promise.finally(() => requestInFlight.delete(promise));
  } else {
    debouncedBatchAddChunk();
  }
}

async function drainQueue() {
  await Promise.all(requestInFlight);
  return;
}

export { addChunk, drainQueue };
