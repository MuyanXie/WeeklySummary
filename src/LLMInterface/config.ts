import dotenv from "dotenv";
dotenv.config();

import { OpenRouter } from "@openrouter/sdk";

const openRouter = new OpenRouter({
  apiKey: process.env.llm_api_key || "",
});

const model = "openai/gpt-4o-mini";

export { openRouter, model };