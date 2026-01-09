import { classifyDoc } from "../semanticClassification";
import type { structuredDoc } from "./config";
import { Glob } from "bun";

async function getAllFilePaths(dir: string): Promise<string[]> {
  const glob = new Glob("**/*");
  const files: string[] = [];

  for await (const file of glob.scan(dir)) {
    files.push(dir + "/" + file);
  }

  return files;
}

async function readDocFromPath(path: string): Promise<string> {
  const file = Bun.file(path);
  return file.text();
}

async function classifyDocs(docs: string[], paths: string[]) {
  const classifiedDocs = [];
  const classificationPromises = [];
  for (let i = 0; i < docs.length; i++) {
    const classificationPromise = classifyDoc(docs[i]!);
    classificationPromises.push(classificationPromise);
  }
  const classifications = await Promise.all(classificationPromises);
  for (let i = 0; i < docs.length; i++) {
    const classification = classifications[i]!;
    const type = classification[0]!["labels"][0];
    classifiedDocs.push({
      content: docs[i],
      type,
      path: paths[i],
    } as structuredDoc);
  }
  return classifiedDocs;
}

async function structuredDocContentsFromPaths(dir: string) {
  const paths = await getAllFilePaths(dir);

  const readPromises = paths.map((path) => readDocFromPath(path));
  const docs = await Promise.all(readPromises);
  return classifyDocs(docs, paths);
}

export { structuredDocContentsFromPaths };
