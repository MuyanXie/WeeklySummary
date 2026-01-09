import { searchDB } from "../semanticSearch";
import { promptWeeklyProgress } from "./config";

const retrieveEngineeringNotesWeeklyProgress = async () => {
  const now = Date.now();
  const searchRes = await searchDB(promptWeeklyProgress, 10, {
    $and: [
      { date: { $gte: now - 1 * 24 * 60 * 60 * 1000 } },
      { type: { $eq: "Engineering Notes" } },
    ],
  });
  const candidateChunks = searchRes.documents[0];
  const metadatas = searchRes.metadatas[0];
  return candidateChunks?.map((chunk, idx) => ({
    content: chunk,
    metadata: metadatas?.[idx],
  }));
};

export { retrieveEngineeringNotesWeeklyProgress };
