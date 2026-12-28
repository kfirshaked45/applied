// Ask the real model one question from the terminal.
// Run: npm run llm:try -w server -- "your question"
import { askLLM } from "./client.js";
import { loadLlmSettings } from "./settings.js";

const question = process.argv[2] ?? "Say hello in Hebrew and in English.";
const result = await askLLM(loadLlmSettings(), [
  { role: "user", content: question },
]);
console.log(result.text);
