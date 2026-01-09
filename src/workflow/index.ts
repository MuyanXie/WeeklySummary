import { generateEmail } from "../LLMInterface";
import { embedDocs } from "./embedDocs";
import { structuredDocContentsFromPaths } from "./prepareDocs";
import { retrieveEngineeringNotesWeeklyProgress } from "./retrieveDocs";

const main = async (dir: string) => {
  // 1. Prepare structured documents from file paths and classify them
  const structuredDocs = await structuredDocContentsFromPaths(dir);

  // 2. Embed documents into the vector database
  await embedDocs(structuredDocs);

  // 3. Retrieve Engineering Weekly Progress
  const weeklyProgressChunks = await retrieveEngineeringNotesWeeklyProgress();

  // 4. Generate Weekly Progress Email using LLM
  if (weeklyProgressChunks) {
    const info = weeklyProgressChunks
      .map((chunkObj) => chunkObj.content)
      .join("\n");
    const emailCompletion = await generateEmail(info);
    const content = emailCompletion?.choices[0]?.message.content;
    const title = `Sam's Weekly Summary for the Week Ending in ${new Date().toLocaleDateString()}`;

    if (typeof content === "string") {
      const tmp = JSON.parse(content);
      const emailContent = tmp.content;

      console.log("\nEmail Title:", title);
      console.log("\nEmail Content:", emailContent);
    } else {
      console.error("Unexpected content format:", content);
    }
  } else {
    console.log("No relevant chunks found for weekly progress.");
  }
};

export { main };
