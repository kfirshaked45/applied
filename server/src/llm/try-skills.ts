// Send the fake CV with your prompt and print the AI's raw answer.
// Run: npm run skills:try -w server   (one of the 100 free calls a day)
import { buildMessages } from "../services/extractSkills.js";
import { splitCv } from "../services/splitCv.js";
import { FAKE_CV } from "../test/fakeCv.js";
import { askLLM } from "./client.js";
import { loadLlmSettings } from "./settings.js";

const messages = buildMessages(splitCv(FAKE_CV), ["React"]);
console.log(messages[1].content, "\n");
const result = await askLLM(loadLlmSettings(), messages);
console.log(result.text);
