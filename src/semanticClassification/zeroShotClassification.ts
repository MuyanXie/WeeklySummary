import {
  pipeline,
  type ZeroShotClassificationOutput,
} from "@xenova/transformers";

import { documentTypes, zeroShotClassificationModel } from "./config";

const classifier = await pipeline(
  "zero-shot-classification",
  zeroShotClassificationModel
);

async function classifyText(
  text: string,
  labels: string[]
): Promise<ZeroShotClassificationOutput[]> {
  const output = await classifier(
    text,
    labels
  );
  if (!Array.isArray(output)) {
    return [output];
  }
  return output;
}

async function classifyDoc(text: string) {
    return classifyText(text, documentTypes);
}

export { classifyDoc };
