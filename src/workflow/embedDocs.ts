import { addChunk, drainQueue } from "../semanticSearch";
import { chunkDocument } from "../semanticSearch/chunk";
import type { structuredDoc } from "./config";

const embedDocs = async (structuredDocs: structuredDoc[]) => {
    for (const {content, path, type} of structuredDocs) {
        const chunks = chunkDocument(content);
        for (const chunk of chunks) {
            addChunk(chunk, { path, type, date: new Date() });
        }
    }
    await drainQueue();
}

export { embedDocs };